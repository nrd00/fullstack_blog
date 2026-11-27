
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LoaderCircle } from "lucide-react";

import { blogApi } from "@/libs/blogApi";
import type { Blog } from "@/types/blog";
import BlogForm from "@/components/admin/BlogForm";

type EditBlogContentProps = {
  id: string;
};

const EditBlogContent = ({ id }: EditBlogContentProps) => {
  const [blog, setBlog] = useState<Blog | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch blog when the component mounts or ID changes
  useEffect(() => {
    let ignore = false;

    const fetchBlog = async () => {
      try {
        const result = await blogApi.getMyBlogById(id);

        if (!ignore) {
          setBlog(result);
        }
      } catch (err) {
        console.error("Failed to load blog:", err);

        if (!ignore) {
          setError(
            "Unable to load this blog. It may not exist or you may not have permission to edit it."
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    void fetchBlog();

    return () => {
      ignore = true;
    };
  }, [id]);

  // Retry loading blog
  const loadBlog = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const result = await blogApi.getMyBlogById(id);
      setBlog(result);
    } catch (err) {
      console.error("Failed to load blog:", err);

      setError(
        "Unable to load this blog. It may not exist or you may not have permission to edit it."
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="container max-w-5xl space-y-6">
        {/* Back to Dashboard */}
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-700"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        {/* Page Header */}
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Edit Blog
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Update your article and publication settings.
          </p>
        </header>

        {/* Loading */}
        {isLoading ? (
          <div className="flex min-h-60 items-center justify-center gap-3 text-slate-500">
            <LoaderCircle size={22} className="animate-spin" />
            <span className="text-sm">Loading blog...</span>
          </div>
        ) : error ? (
          /* Error */
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <p className="text-sm text-red-700">{error}</p>

            <button
              onClick={() => void loadBlog()}
              className="mt-4 text-sm font-semibold text-red-700 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : blog ? (
          /* Blog Form */
          <BlogForm initialBlog={blog} />
        ) : null}
      </div>
    </main>
  );
};

export default EditBlogContent;
