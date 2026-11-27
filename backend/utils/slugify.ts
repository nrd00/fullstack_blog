import Blog from "../models/Blog.js";

export const slugify = (text: string): string => {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

export const generateUniqueSlug = async (
  title: string,
  excludeBlogId?: string
): Promise<string> => {
  const baseSlug = slugify(title) || "blog";
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existingBlog = await Blog.findOne({
      slug,
      ...(excludeBlogId
        ? { _id: { $ne: excludeBlogId } }
        : {}),
    }).select("_id");

    if (!existingBlog) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
};