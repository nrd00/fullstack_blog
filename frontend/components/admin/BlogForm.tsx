
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, ImagePlus, LoaderCircle } from "lucide-react";

import { blogApi } from "@/libs/blogApi";
import type {
  Blog,
  BlogContentSection,
  BlogStatus,
  CreateBlogPayload,
} from "@/types/blog";
import Image from "next/image";

type BlogFormProps = {
  initialBlog?: Blog;
};

const BlogForm = ({ initialBlog }: BlogFormProps) => {
  const router = useRouter();
  const isEditing = Boolean(initialBlog);

  const [title, setTitle] = useState(initialBlog?.title ?? "");
  const [category, setCategory] = useState(initialBlog?.category ?? "");
  const [description, setDescription] = useState(
    initialBlog?.description ?? "",
  );
  const [image, setImage] = useState(initialBlog?.image ?? "");
  const [tags, setTags] = useState(initialBlog?.tags.join(", ") ?? "");
  const [status, setStatus] = useState<BlogStatus>(
    initialBlog?.status ?? "draft",
  );

  const [content, setContent] = useState<BlogContentSection[]>(
    initialBlog?.content?.length
      ? initialBlog.content.map((section) => ({
          heading: section.heading,
          paragraphs: [...section.paragraphs],
        }))
      : [{ heading: "", paragraphs: [""] }],
  );

  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const updateSection = (
    sectionIndex: number,
    field: "heading",
    value: string,
  ) => {
    setContent((current) =>
      current.map((section, index) =>
        index === sectionIndex ? { ...section, [field]: value } : section,
      ),
    );
  };

  const updateParagraph = (
    sectionIndex: number,
    paragraphIndex: number,
    value: string,
  ) => {
    setContent((current) =>
      current.map((section, index) =>
        index === sectionIndex
          ? {
              ...section,
              paragraphs: section.paragraphs.map((paragraph, pIndex) =>
                pIndex === paragraphIndex ? value : paragraph,
              ),
            }
          : section,
      ),
    );
  };

  const addSection = () => {
    setContent((current) => [
      ...current,
      { heading: "", paragraphs: [""] },
    ]);
  };

  const removeSection = (sectionIndex: number) => {
    setContent((current) =>
      current.filter((_, index) => index !== sectionIndex),
    );
  };

  const addParagraph = (sectionIndex: number) => {
    setContent((current) =>
      current.map((section, index) =>
        index === sectionIndex
          ? { ...section, paragraphs: [...section.paragraphs, ""] }
          : section,
      ),
    );
  };

  const removeParagraph = (
    sectionIndex: number,
    paragraphIndex: number,
  ) => {
    setContent((current) =>
      current.map((section, index) =>
        index === sectionIndex && section.paragraphs.length > 1
          ? {
              ...section,
              paragraphs: section.paragraphs.filter(
                (_, pIndex) => pIndex !== paragraphIndex,
              ),
            }
          : section,
      ),
    );
  };

  const handleImageUpload = async (file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return;
    }

    setError("");
    setIsUploading(true);

    try {
      const uploadedImage = await blogApi.uploadImage(file);
      setImage(uploadedImage.secure_url);
    } catch (err) {
      console.error("Image upload failed:", err);
      setError("Image upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const cleanContent = content.map((section) => ({
      heading: section.heading.trim(),
      paragraphs: section.paragraphs
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
    }));

    if (cleanContent.some((section) => !section.heading || !section.paragraphs.length)) {
      setError("Every content section needs a heading and at least one paragraph.");
      return;
    }

    const payload: CreateBlogPayload = {
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      image: image.trim(),
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      content: cleanContent,
      status,
    };

    setIsSaving(true);

    try {
      if (initialBlog) {
        await blogApi.updateBlog(initialBlog._id, payload);
      } else {
        await blogApi.createBlog(payload);
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      console.error("Blog save failed:", err);
      setError(
        "Unable to save your blog. Please check your fields and try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      {/* Basic Information */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Basic Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Add your article title, category, and introduction.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-semibold">
            Blog title *
          </label>
          <input
            id="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            minLength={5}
            maxLength={150}
            placeholder="Enter an engaging blog title"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
          <p className="text-right text-xs text-slate-400">
            {title.length}/150
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="category" className="text-sm font-semibold">
            Category *
          </label>
          <input
            id="category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
            maxLength={80}
            placeholder="e.g. Web Development"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-semibold">
            Short description *
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
            minLength={20}
            maxLength={500}
            rows={4}
            placeholder="Write a short introduction to your article..."
            className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
          <p className="text-right text-xs text-slate-400">
            {description.length}/500
          </p>
        </div>
      </section>

      {/* Featured Image */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Featured Image
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Upload an image to Cloudinary or provide an image URL.
          </p>
        </div>

        <div className="space-y-3">
          <label
            htmlFor="image-upload"
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center transition hover:border-emerald-400 hover:bg-emerald-50/50"
          >
            {isUploading ? (
              <LoaderCircle className="animate-spin text-emerald-600" size={30} />
            ) : (
              <ImagePlus className="text-emerald-600" size={30} />
            )}

            <span className="mt-3 text-sm font-semibold text-slate-700">
              {isUploading ? "Uploading image..." : "Choose an image"}
            </span>
            <span className="mt-1 text-xs text-slate-500">
              PNG, JPG, WEBP · Maximum 5 MB
            </span>
          </label>

          <input
            id="image-upload"
            type="file"
            accept="image/*"
            disabled={isUploading}
            onChange={(event) => {
              void handleImageUpload(event.target.files?.[0]);
              event.target.value = "";
            }}
            className="sr-only"
          />

          <div className="space-y-2">
            <label htmlFor="image-url" className="text-sm font-semibold">
              Image URL
            </label>
            <input
              id="image-url"
              type="url"
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {image && (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <Image
                width={250}
                height={120}
                src={image}
                alt="Featured image preview"
                className="max-h-72 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setImage("")}
                className="w-full border-t border-slate-200 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Remove image
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Article Content */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Article Content
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Organize your article into sections and paragraphs.
            </p>
          </div>

          <button
            type="button"
            onClick={addSection}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200 px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            <Plus size={16} />
            Add Section
          </button>
        </div>

        {content.map((section, sectionIndex) => (
          <div
            key={sectionIndex}
            className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-semibold text-slate-800">
                Section {sectionIndex + 1}
              </h3>

              {content.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSection(sectionIndex)}
                  aria-label={`Remove section ${sectionIndex + 1}`}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={17} />
                </button>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Section heading *</label>
              <input
                value={section.heading}
                onChange={(event) =>
                  updateSection(sectionIndex, "heading", event.target.value)
                }
                required
                maxLength={150}
                placeholder="Enter section heading"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            {section.paragraphs.map((paragraph, paragraphIndex) => (
              <div key={paragraphIndex} className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">
                    Paragraph {paragraphIndex + 1} *
                  </label>

                  {section.paragraphs.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        removeParagraph(sectionIndex, paragraphIndex)
                      }
                      className="text-xs font-medium text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <textarea
                  value={paragraph}
                  onChange={(event) =>
                    updateParagraph(
                      sectionIndex,
                      paragraphIndex,
                      event.target.value,
                    )
                  }
                  required
                  rows={5}
                  placeholder="Write your paragraph..."
                  className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm leading-7 outline-none focus:border-emerald-500"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={() => addParagraph(sectionIndex)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <Plus size={15} />
              Add Paragraph
            </button>
          </div>
        ))}
      </section>

      {/* Tags and Publishing */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="space-y-2">
          <label htmlFor="tags" className="text-sm font-semibold">
            Tags
          </label>
          <input
            id="tags"
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            placeholder="React, Next.js, TypeScript"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
          <p className="text-xs text-slate-500">
            Separate tags with commas. Maximum 10 tags, 40 characters each.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="status" className="text-sm font-semibold">
            Publication Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as BlogStatus)
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
          >
            <option value="draft">Save as Draft</option>
            <option value="published">Publish Immediately</option>
          </select>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/admin")}
          disabled={isSaving || isUploading}
          className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSaving || isUploading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving && <LoaderCircle size={17} className="animate-spin" />}
          {isSaving
            ? "Saving..."
            : isEditing
              ? "Update Blog"
              : status === "published"
                ? "Publish Blog"
                : "Save Draft"}
        </button>
      </div>
    </form>
  );
};

export default BlogForm;
