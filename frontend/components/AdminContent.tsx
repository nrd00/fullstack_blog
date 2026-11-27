
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Layers3,
  PlusCircle,
  TrendingUp,
  ArrowUpRight,
  Pencil,
  Eye,
  Trash2,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { blogApi } from "@/libs/blogApi";
import type { Blog } from "@/types/blog";
import { useAuth } from "@/app/context/AuthContext";

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const AdminContent = () => {
  const { isReady, isLoggedIn } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "blogs">("overview");
  const [posts, setPosts] = useState<Blog[]>([]);
  const [totalPosts, setTotalPosts] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  
const loadPosts = useCallback(async () => {
  setIsLoading(true);
  setError("");

  try {
    const result = await blogApi.getMyBlogs({
      page: 1,
      limit: 50,
      sort: "newest",
    });

    setPosts(result.data);
    setTotalPosts(result.pagination.total);
  } catch (err) {
    console.error("Failed to load admin blogs:", err);
    setError(
      "Unable to load your posts. Please check your login and try again."
    );
  } finally {
    setIsLoading(false);
  }
}, []);

useEffect(() => {
  if (!isReady || !isLoggedIn) return;
  void loadPosts();
}, [isReady, isLoggedIn, loadPosts]);


  const handleDelete = async (post: Blog) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${post.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      await blogApi.deleteBlog(post._id);
      setPosts((current) => current.filter((item) => item._id !== post._id));
      setTotalPosts((current) => Math.max(0, current - 1));
    } catch (err) {
      console.error("Failed to delete blog:", err);
      window.alert("Unable to delete this post. Please try again.");
    }
  };

  const publishedCount = posts.filter(
    (post) => post.status === "published",
  ).length;

  const draftCount = posts.filter(
    (post) => post.status === "draft",
  ).length;

  const dashboardStats = [
    {
      title: "Total Posts",
      value: totalPosts,
      description: "All your blog posts",
      icon: FileText,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Published Posts",
      value: publishedCount,
      description: "Visible on your website",
      icon: Eye,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Draft Posts",
      value: draftCount,
      description: "Not publicly visible",
      icon: Layers3,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 p-4 text-slate-900 sm:p-6 lg:p-8">
      <div className="container space-y-7">
        {/* Page Header */}
        <header className="flex flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Content Management Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage blog posts, create new content, and monitor your articles.
            </p>
          </div>

          <Link
            href="/admin/blogs/new"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <PlusCircle size={18} />
            Create New Post
          </Link>
        </header>

        {/* Tabs */}
        <nav className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
          <button
            onClick={() => setActiveTab("overview")}
            className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
              activeTab === "overview"
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            Dashboard Overview
          </button>

          <button
            onClick={() => setActiveTab("blogs")}
            className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
              activeTab === "blogs"
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            Post Management ({totalPosts})
          </button>
        </nav>

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-60 items-center justify-center gap-3 text-slate-500">
            <LoaderCircle className="animate-spin" size={22} />
            <span className="text-sm">Loading your posts...</span>
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              onClick={() => void loadPosts()}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-700"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {!isLoading && !error && (
          <>
            {/* Dashboard Overview */}
            {activeTab === "overview" && (
              <section className="space-y-7">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {dashboardStats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <article
                        key={stat.title}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-slate-500">
                            {stat.title}
                          </p>

                          <div className={`rounded-lg p-2.5 ${stat.bg} ${stat.color}`}>
                            <Icon size={20} />
                          </div>
                        </div>

                        <h2 className="mt-4 text-3xl font-bold tracking-tight">
                          {stat.value}
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                          {stat.description}
                        </p>
                      </article>
                    );
                  })}
                </div>

                {/* Recent Activity */}
                <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
                  <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-xl font-bold">Recent Post Activity</h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Review your latest articles and publication status.
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveTab("blogs")}
                      className="inline-flex items-center gap-2 self-start text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      View all blogs
                      <ArrowUpRight size={16} />
                    </button>
                  </div>

                  {posts.length === 0 ? (
                    <div className="rounded-2xl bg-slate-50 p-8 text-center">
                      <FileText className="mx-auto text-slate-400" size={32} />
                      <p className="mt-3 font-semibold">No posts yet</p>
                      <p className="mt-1 text-sm text-slate-500">
                        Create your first blog post to get started.
                      </p>
                      <Link
                        href="/admin/blogs/new"
                        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700"
                      >
                        <PlusCircle size={16} />
                        Create your first post
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {posts.slice(0, 3).map((post) => (
                        <article
                          key={post._id}
                          className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex min-w-0 items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                              <FileText size={22} />
                            </div>

                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-semibold">
                                {post.title}
                              </h3>
                              <p className="mt-1 text-xs text-slate-500">
                                {formatDate(post.createdAt)} · {post.category}
                              </p>
                              <span
                                className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                  post.status === "published"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-amber-100 text-amber-700"
                                }`}
                              >
                                {post.status}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-center">
                            {post.status === "published" && (
                              <Link
                                href={`/blogs/${post.slug}`}
                                aria-label={`View ${post.title}`}
                                className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
                              >
                                <Eye size={15} />
                              </Link>
                            )}

                            <Link
                              href={`/admin/blogs/${post._id}/edit`}
                              aria-label={`Edit ${post.title}`}
                              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
                            >
                              <Pencil size={15} />
                            </Link>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                {/* Quick Shortcuts */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <Link
                    href="/admin/blogs/new"
                    className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-emerald-300 hover:shadow-sm"
                  >
                    <div>
                      <h3 className="font-semibold">Create a new article</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Start writing your next blog post.
                      </p>
                    </div>
                    <PlusCircle
                      className="text-emerald-600 transition group-hover:scale-110"
                      size={24}
                    />
                  </Link>

                  <button
                    onClick={() => setActiveTab("blogs")}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left transition hover:border-blue-300 hover:shadow-sm"
                  >
                    <div>
                      <h3 className="font-semibold">Manage your content</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Review drafts and published articles.
                      </p>
                    </div>
                    <TrendingUp className="text-blue-600" size={24} />
                  </button>
                </div>
              </section>
            )}

            {/* Post Management */}
            {activeTab === "blogs" && (
              <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-xl font-bold">Post Management</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage, review, and edit your articles.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => void loadPosts()}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <RefreshCw size={16} />
                      Refresh
                    </button>

                    <Link
                      href="/admin/blogs/new"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      <PlusCircle size={17} />
                      New Post
                    </Link>
                  </div>
                </div>

                {posts.length === 0 ? (
                  <div className="border-t border-slate-100 p-10 text-center">
                    <FileText className="mx-auto text-slate-400" size={36} />
                    <h3 className="mt-3 font-semibold">No blog posts found</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Your created posts will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-212.5 text-left text-sm">
                      <thead className="border-y border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-6 py-4 font-semibold">Post Title</th>
                          <th className="px-6 py-4 font-semibold">Category</th>
                          <th className="px-6 py-4 font-semibold">Status</th>
                          <th className="px-6 py-4 font-semibold">Date</th>
                          <th className="px-6 py-4 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {posts.map((post) => (
                          <tr key={post._id} className="hover:bg-slate-50">
                            <td className="max-w-xs px-6 py-5 font-semibold text-slate-800">
                              <p className="truncate">{post.title}</p>
                            </td>

                            <td className="px-6 py-5 text-slate-500">
                              {post.category}
                            </td>

                            <td className="px-6 py-5">
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                  post.status === "published"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-amber-100 text-amber-700"
                                }`}
                              >
                                {post.status}
                              </span>
                            </td>

                            <td className="px-6 py-5 text-slate-600">
                              {formatDate(post.createdAt)}
                            </td>

                            <td className="px-6 py-5">
                              <div className="flex items-center justify-end gap-1">
                                {post.status === "published" && (
                                  <Link
                                    href={`/blogs/${post.slug}`}
                                    aria-label={`View ${post.title}`}
                                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                  >
                                    <Eye size={18} />
                                  </Link>
                                )}

                                <Link
                                  href={`/admin/blogs/${post._id}/edit`}
                                  aria-label={`Edit ${post.title}`}
                                  className="rounded-lg p-2 text-indigo-500 hover:bg-indigo-100 hover:text-indigo-900"
                                >
                                  <Pencil size={18} />
                                </Link>

                                <button
                                  onClick={() => void handleDelete(post)}
                                  aria-label={`Delete ${post.title}`}
                                  className="rounded-lg p-2 text-red-500 hover:bg-red-100 hover:text-red-900"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
                  Showing {posts.length} of {totalPosts} posts
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
};

export default AdminContent;
