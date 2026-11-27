import type { Request, Response } from "express";

import Blog from "../models/Blog.js";
import User from "../models/User.js";

import {
  createBlogSchema,
  updateBlogSchema,
  blogQuerySchema,
  blogIdSchema,
} from "../validators/blogValidator.js";

import { generateUniqueSlug } from "../utils/slugify.js";
import { calculateReadTime } from "../utils/calculateReadTime.js";

// --------------------------------------------------
// SHARED HELPERS
// --------------------------------------------------

const getAuthUserId = (req: Request): string | null => {
  return req.authUserId ?? null;
};

const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const isDuplicateKeyError = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
};

const handleControllerError = (
  res: Response,
  error: unknown,
  message: string,
): void => {
  console.error(message, error);

  if (isDuplicateKeyError(error)) {
    res.status(409).json({
      success: false,
      message:
        "A blog with this slug already exists. Please use a different title.",
    });
    return;
  }

  res.status(500).json({
    success: false,
    message: "Something went wrong. Please try again.",
  });
};

const buildBlogFilter = (
  query: {
    search?: string;
    category?: string;
  },
  authorId?: string,
) => {
  const filter: Record<string, unknown> = {};

  if (authorId) {
    filter.author = authorId;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.search?.trim()) {
    const search = escapeRegex(query.search.trim());

    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { tags: { $regex: search, $options: "i" } },
    ];
  }

  return filter;
};

const getPagination = (page: number, limit: number) => ({
  page,
  limit,
  skip: (page - 1) * limit,
});

const sendBlogList = async (
  res: Response,
  filter: Record<string, unknown>,
  page: number,
  limit: number,
  sort: "newest" | "oldest",
  message: string,
): Promise<void> => {
  const { skip } = getPagination(page, limit);
  const sortOrder = sort === "oldest" ? 1 : -1;

  const [blogs, total] = await Promise.all([
    Blog.find(filter)
      .populate("author", "name email")
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(limit)
      .lean(),

    Blog.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    message,
    data: blogs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  });
};

// --------------------------------------------------
// GET PUBLIC BLOGS
// GET /blogs
// --------------------------------------------------

export const getBlogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = blogQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid query parameters.",
        errors: parsed.error.flatten(),
      });
      return;
    }

    const { page, limit, search, category, sort } = parsed.data;

    const filter = buildBlogFilter({
      ...(search !== undefined && { search }),
      ...(category !== undefined && { category }),
    });

    // Public visitors can only see published blogs.
    filter.status = "published";

    await sendBlogList(
      res,
      filter,
      page,
      limit,
      sort,
      "Blogs fetched successfully.",
    );
  } catch (error) {
    handleControllerError(res, error, "Get blogs error:");
  }
};

// --------------------------------------------------
// GET FEATURED BLOGS
// GET /blogs/featured
// --------------------------------------------------

export const getFeaturedBlogs = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const requestedLimit = Number(req.query.limit);

    const limit = Number.isFinite(requestedLimit)
      ? Math.min(Math.max(Math.floor(requestedLimit), 1), 20)
      : 5;

    const blogs = await Blog.find({
      status: "published",
      featured: true,
    })
      .populate("author", "name email")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      message: "Featured blogs fetched successfully.",
      data: blogs,
    });
  } catch (error) {
    handleControllerError(res, error, "Get featured blogs error:");
  }
};

// --------------------------------------------------
// GET BLOG BY SLUG
// GET /blogs/slug/:slug
// --------------------------------------------------

export const getBlogBySlug = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const slugParam = req.params.slug;

    const slug = typeof slugParam === "string" ? slugParam.trim() : "";

    if (!slug) {
      res.status(400).json({
        success: false,
        message: "A valid blog slug is required.",
      });
      return;
    }

    const blog = await Blog.findOne({
      slug,
      status: "published",
    }).populate("author", "name email");

    if (!blog) {
      res.status(404).json({
        success: false,
        message: "Blog not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Blog fetched successfully.",
      data: blog,
    });
  } catch (error) {
    handleControllerError(res, error, "Get blog by slug error:");
  }
};

// --------------------------------------------------
// GET BLOG CATEGORIES
// GET /blogs/categories
// --------------------------------------------------

export const getBlogCategories = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const categories = await Blog.distinct("category", {
      status: "published",
    });

    res.status(200).json({
      success: true,
      message: "Categories fetched successfully.",
      data: categories.sort((a, b) => a.localeCompare(b)),
    });
  } catch (error) {
    handleControllerError(res, error, "Get categories error:");
  }
};

// --------------------------------------------------
// CREATE BLOG
// POST /blogs
// --------------------------------------------------

export const createBlog = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = getAuthUserId(req);

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const parsed = createBlogSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: parsed.error.flatten(),
      });
      return;
    }

    const authorExists = await User.exists({ _id: userId });

    if (!authorExists) {
      res.status(401).json({
        success: false,
        message: "User account no longer exists.",
      });
      return;
    }

    const data = parsed.data;
    const slug = await generateUniqueSlug(data.title);
    const readTime = calculateReadTime(data.content);

    const blog = await Blog.create({
      title: data.title,
      slug,
      category: data.category,
      description: data.description,
      image: data.image ?? "",
      author: userId,
      tags: data.tags,
      content: data.content,
      status: data.status,
      featured: false,
      readTime,
    });

    const populatedBlog = await blog.populate("author", "name email");

    res.status(201).json({
      success: true,
      message: "Blog created successfully.",
      data: populatedBlog,
    });
  } catch (error) {
    handleControllerError(res, error, "Create blog error:");
  }
};

// --------------------------------------------------
// GET MY BLOGS
// GET /blogs/my-blogs
// --------------------------------------------------

export const getMyBlogs = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    if (!req.authUserId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    // Only fetch blogs created by the logged-in user.
    const filter = {
      author: req.authUserId,
    };

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate("author", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Blog.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: "Your blogs fetched successfully.",
      data: blogs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get my blogs error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch your blogs.",
    });
  }
};

// --------------------------------------------------
// GET MY BLOG BY ID
// GET /blogs/my-blogs/:id
// --------------------------------------------------

export const getMyBlogById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = getAuthUserId(req);

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const parsedId = blogIdSchema.safeParse(req.params.id);

    if (!parsedId.success) {
      res.status(400).json({
        success: false,
        message: "Invalid blog ID.",
      });
      return;
    }

    const blog = await Blog.findOne({
      _id: parsedId.data,
      author: userId,
    }).populate("author", "name email");

    if (!blog) {
      res.status(404).json({
        success: false,
        message: "Blog not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Blog fetched successfully.",
      data: blog,
    });
  } catch (error) {
    handleControllerError(res, error, "Get my blog error:");
  }
};

// --------------------------------------------------
// UPDATE BLOG
// PATCH /blogs/:id
// --------------------------------------------------

export const updateBlog = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = getAuthUserId(req);

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const parsedId = blogIdSchema.safeParse(req.params.id);

    if (!parsedId.success) {
      res.status(400).json({
        success: false,
        message: "Invalid blog ID.",
      });
      return;
    }

    const parsedBody = updateBlogSchema.safeParse(req.body);

    if (!parsedBody.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: parsedBody.error.flatten(),
      });
      return;
    }

    const blog = await Blog.findOne({
      _id: parsedId.data,
      author: userId,
    });

    if (!blog) {
      res.status(404).json({
        success: false,
        message: "Blog not found or you don't have permission to edit it.",
      });
      return;
    }

    const data = parsedBody.data;

    if (data.title !== undefined && data.title !== blog.title) {
      blog.title = data.title;
      blog.slug = await generateUniqueSlug(data.title, blog._id.toString());
    }

    if (data.category !== undefined) blog.category = data.category;
    if (data.description !== undefined) blog.description = data.description;
    if (data.image !== undefined) blog.image = data.image;
    if (data.tags !== undefined) blog.tags = data.tags;
    if (data.content !== undefined) blog.content = data.content;
    if (data.status !== undefined) blog.status = data.status;

    if (data.content !== undefined) {
      blog.readTime = calculateReadTime(data.content);
    }

    // Do not reset or accept featured from a normal user's update request.
    // Featured status should be managed through a separate admin endpoint.

    await blog.save();

    const populatedBlog = await blog.populate("author", "name email");

    res.status(200).json({
      success: true,
      message: "Blog updated successfully.",
      data: populatedBlog,
    });
  } catch (error) {
    handleControllerError(res, error, "Update blog error:");
  }
};

// --------------------------------------------------
// DELETE BLOG
// DELETE /blogs/:id
// --------------------------------------------------

export const deleteBlog = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = getAuthUserId(req);

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const parsedId = blogIdSchema.safeParse(req.params.id);

    if (!parsedId.success) {
      res.status(400).json({
        success: false,
        message: "Invalid blog ID.",
      });
      return;
    }

    const blog = await Blog.findOneAndDelete({
      _id: parsedId.data,
      author: userId,
    });

    if (!blog) {
      res.status(404).json({
        success: false,
        message: "Blog not found or you don't have permission to delete it.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Blog deleted successfully.",
    });
  } catch (error) {
    handleControllerError(res, error, "Delete blog error:");
  }
};
