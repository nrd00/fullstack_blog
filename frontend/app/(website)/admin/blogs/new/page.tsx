
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BlogForm from "@/components/admin/BlogForm";
export const instant = false;

export default function CreateBlogPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="container max-w-5xl space-y-6">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-700"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Create New Blog
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Write, organize, and publish a new article.
          </p>
        </header>

        <BlogForm />
      </div>
    </main>
  );
}
