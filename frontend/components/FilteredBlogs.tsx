"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import BlogCard from "@/components/BlogCard";
import Pagination from "@/components/Pagination";
import { blogApi } from "@/libs/blogApi";

import type { Blog } from "@/types/blog";

const POSTS_PER_PAGE = 6;

export default function FilteredBlogs() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") || "All Categories";

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBlogs, setTotalBlogs] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Debounce search input to avoid sending a request on every keystroke.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setCurrentPage(1);
    }, 400);

    return () => clearTimeout(timeout);
  }, [search]);

  // Fetch available categories.
  useEffect(() => {
    let isActive = true;

    const fetchCategories = async () => {
      try {
        const result = await blogApi.getCategories();

        if (isActive) {
          setCategories(Array.isArray(result) ? result : []);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };

    void fetchCategories();

    return () => {
      isActive = false;
    };
  }, []);

  // Fetch blogs from the backend.
  useEffect(() => {
    let isActive = true;

    const fetchBlogs = async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await blogApi.getBlogs({
          page: currentPage,
          limit: POSTS_PER_PAGE,
          search: debouncedSearch || undefined,
          category:
            activeCategory === "All Categories" ? undefined : activeCategory,
          sort: "newest",
        });

        if (!isActive) return;

        console.log("Blogs API response:", result);

        console.log("Pagination:", result?.pagination);

        setBlogs(result.data);
        setTotalBlogs(result.pagination.total);
        setTotalPages(Math.max(1, result.pagination.totalPages));
      } catch (error) {
        console.error("Failed to fetch blogs:", error);

        if (isActive) {
          setBlogs([]);
          setTotalBlogs(0);
          setTotalPages(1);
          setError(
            "Unable to load articles. Please check your connection and try again.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void fetchBlogs();

    return () => {
      isActive = false;
    };
  }, [currentPage, debouncedSearch, activeCategory]);

  // Update category in the URL.
  const handleCategoryChange = useCallback(
    (category: string) => {
      setCurrentPage(1);

      const params = new URLSearchParams(searchParams.toString());

      if (category === "All Categories") {
        params.delete("category");
      } else {
        params.set("category", category);
      }

      const query = params.toString();

      router.push(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCurrentPage(1);
    handleCategoryChange("All Categories");
  };

  return (
    <div>
      {/* Filter toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          {/* Search input */}
          <div className="relative w-full xl:max-w-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search articles..."
              aria-label="Search articles"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCategoryChange("All Categories")}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeCategory === "All Categories"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Categories
            </button>

            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeCategory === category
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results heading */}
      <div className="mb-5 mt-8 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-900">{totalBlogs}</span>{" "}
          {totalBlogs === 1 ? "article" : "articles"}
        </p>

        {(search || activeCategory !== "All Categories") && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Loading skeleton */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: POSTS_PER_PAGE }).map((_, index) => (
            <div
              key={index}
              className="h-97.5 animate-pulse rounded-2xl border border-slate-200 bg-white"
            >
              <div className="h-52 rounded-t-2xl bg-slate-200" />
              <div className="space-y-4 p-5">
                <div className="h-3 w-1/3 rounded bg-slate-200" />
                <div className="h-5 w-full rounded bg-slate-200" />
                <div className="h-4 w-4/5 rounded bg-slate-200" />
                <div className="mt-6 h-9 w-1/2 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-red-800">
            Something went wrong
          </h2>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => setCurrentPage((page) => page)}
            className="mt-5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try again
          </button>
        </div>
      ) : blogs.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {blogs.map((blog) => (
            <BlogCard key={blog._id} blog={blog} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No articles found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Try another search term or choose a different category.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Server-side pagination */}
      {!isLoading && !error && blogs.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
}
