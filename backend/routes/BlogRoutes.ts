import { Router } from "express";

import {
  getBlogs,
  getFeaturedBlogs,
  getBlogBySlug,
  getBlogCategories,
  createBlog,
  getMyBlogs,
  getMyBlogById,
  updateBlog,
  deleteBlog,
} from "../controllers/blogcontroller.js";

// Import your EXISTING authentication middleware here.
// Replace "protect" with its actual exported name if different.
import { protect } from "../middlewares/authMiddleware.js";
import { uploadBlogImage } from "../controllers/uploadController.js";
import upload from "../middlewares/uploadMiddleware.js";

const BlogRoutes = Router();

// ===============================
// Public routes
// ===============================

BlogRoutes.get("/", getBlogs);

BlogRoutes.get("/featured", getFeaturedBlogs);

BlogRoutes.get("/categories", getBlogCategories);

BlogRoutes.get("/slug/:slug", getBlogBySlug);

// ===============================
// Authenticated routes
// ===============================

BlogRoutes.post("/", protect, createBlog);

BlogRoutes.get("/my-blogs", protect, getMyBlogs);

BlogRoutes.get("/my-blogs/:id", protect, getMyBlogById);

BlogRoutes.patch("/:id", protect, updateBlog);

BlogRoutes.delete("/:id", protect, deleteBlog);



// Add this with your protected routes:
BlogRoutes.post(
  "/upload-image",
  protect,
  upload.single("image"),
  uploadBlogImage,
);

export default BlogRoutes;