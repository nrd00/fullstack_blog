import type { BlogContentSection } from "../models/Blog.js";

export const calculateReadTime = (
  content: BlogContentSection[]
): string => {
  const text = content
    .map((section) => {
      return `${section.heading} ${section.paragraphs.join(" ")}`;
    })
    .join(" ");

  const wordCount = text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  // Average reading speed: 200 words per minute
  const minutes = Math.max(1, Math.ceil(wordCount / 200));

  return `${minutes} min read`;
};