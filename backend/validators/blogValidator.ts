import { z } from "zod";

const contentSectionSchema = z.object({
  heading: z.string().trim().min(1).max(150),
  paragraphs: z
    .array(z.string().trim().min(1))
    .min(1, "A content section needs at least one paragraph."),
});

const blogFieldsSchema = z.object({
  title: z.string().trim().min(5).max(150),

  category: z.string().trim().min(1).max(80),

  description: z.string().trim().min(20).max(500),

  image: z
    .string()
    .trim()
    .url()
    .or(z.literal(""))
    .optional(),

  tags: z
    .array(z.string().trim().min(1).max(40))
    .max(10)
    .default([]),

  content: z.array(contentSectionSchema).min(1),

  status: z.enum(["draft", "published"]).default("draft"),
});

export const createBlogSchema = blogFieldsSchema;

export const updateBlogSchema = blogFieldsSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required to update a blog.",
  }
);

export const blogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),

  search: z.string().trim().optional(),

  category: z.string().trim().optional(),

  sort: z.enum(["newest", "oldest"]).default("newest"),
});

export const blogIdSchema = z.string().regex(/^[a-f\d]{24}$/i, {
  message: "Invalid blog ID.",
});