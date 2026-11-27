
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export default function Hero() {
  const [search, setSearch] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (search.trim()) {
      router.push(`/blog?search=${encodeURIComponent(search.trim())}`);
    } else {
      router.push("/blog");
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#fafaff]">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-125 w-125 rounded-full bg-violet-200/40 blur-[120px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-100 w-100 rounded-full bg-blue-100/40 blur-[120px]" />

      <div className="relative mx-auto grid min-h-162.5 max-w-7xl items-center gap-16 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-10 lg:py-24">
        {/* LEFT CONTENT */}
        <div className="relative z-10 max-w-2xl">
          {/* Badge */}
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-sm font-medium text-violet-700 shadow-sm backdrop-blur">
            <Sparkles size={15} />
            Welcome to dev.pen
          </div>

          {/* Heading */}
          <h1 className="text-5xl font-bold leading-[1.08] tracking-[-0.055em] text-gray-950 sm:text-6xl lg:text-7xl">
            Ideas worth
            <br />
            <span className="bg-linear-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              reading & sharing.
            </span>
          </h1>

          {/* Description */}
          <p className="mt-7 max-w-lg text-base leading-8 text-gray-600 sm:text-lg">
            Discover fresh perspectives, explore technology, and read stories
            that inspire you to build, learn, and think differently.
          </p>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="mt-9 flex max-w-xl items-center rounded-2xl border border-gray-200 bg-white p-2 shadow-[0_8px_35px_rgba(30,20,80,0.07)] transition focus-within:border-violet-300 focus-within:ring-4 focus-within:ring-violet-100"
          >
            <Search className="ml-3 shrink-0 text-gray-400" size={20} />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles, topics..."
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 sm:text-base"
            />

            <button
              type="submit"
              aria-label="Search articles"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-700"
            >
              <Search size={20} />
            </button>
          </form>

          {/* CTA */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link
              href="/blogs"
              className="group inline-flex items-center gap-2 rounded-xl bg-gray-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-gray-800"
            >
              Explore articles
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-3 py-3 text-sm font-medium text-gray-600 transition hover:text-violet-700"
            >
              About DevPen
              <ArrowUpRight size={16} />
            </Link>
          </div>

          {/* Small trust / topic line */}
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-gray-500">
            <span className="flex items-center gap-2">
              <Code2 size={16} className="text-violet-600" />
              Technology
            </span>
            <span className="flex items-center gap-2">
              <BookOpen size={16} className="text-violet-600" />
              Tutorials
            </span>
            <span className="flex items-center gap-2">
              <TrendingUp size={16} className="text-violet-600" />
              Insights
            </span>
          </div>
        </div>

        {/* RIGHT VISUAL */}
        <div className="relative mx-auto flex w-full max-w-145 items-center justify-center py-8 lg:py-0">
          {/* Main background shape */}
          <div className="absolute h-105 w-105 rounded-[50%] bg-linear-to-br from-violet-200/70 via-indigo-100/70 to-blue-100/70 blur-[1px] sm:h-125 sm:w-125" />

          {/* Decorative dots */}
          <div className="absolute right-8 top-8 grid grid-cols-5 gap-3 opacity-40">
            {Array.from({ length: 25 }).map((_, i) => (
              <span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-violet-500"
              />
            ))}
          </div>

          {/* Main featured card */}
          <div className="relative z-10 w-full max-w-110 -rotate-2 rounded-3xl border border-white/80 bg-white p-4 shadow-[0_30px_80px_rgba(80,60,180,0.15)] sm:p-5">
            {/* Featured image area */}
            <div className="relative flex h-57.5 overflow-hidden rounded-2xl bg-linear-to-br from-[#6D5DFB] via-[#8878FF] to-[#B9AEFF] sm:h-67.5">
              {/* Abstract image */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.35),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(40,20,120,0.25),transparent_40%)]" />

              <div className="absolute left-8 top-8 h-32 w-32 rounded-full border border-white/30 sm:h-40 sm:w-40" />
              <div className="absolute left-14 top-14 h-20 w-20 rounded-full bg-white/20 blur-sm sm:left-20 sm:top-20 sm:h-28 sm:w-28" />

              <div className="absolute bottom-6 left-6 right-6">
                <span className="mb-3 inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                  Featured story
                </span>

                <h3 className="max-w-xs text-2xl font-bold leading-tight text-white sm:text-3xl">
                  The future belongs to curious minds.
                </h3>
              </div>

              {/* Floating icon */}
              <div className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/20 text-white backdrop-blur-lg">
                <Sparkles size={22} />
              </div>
            </div>

            {/* Card content */}
            <div className="px-1 pb-1 pt-5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                  Technology & Ideas
                </span>

                <span className="text-xs text-gray-400">
                  6 min read
                </span>
              </div>

              <h3 className="mt-4 text-xl font-semibold tracking-tight text-gray-900">
                Exploring the ideas shaping tomorrow
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Learn, discover, and stay inspired by what&apos;s happening
                in the world of technology.
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                    DP
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-gray-800">
                      DevPen Editorial
                    </p>
                    <p className="text-xs text-gray-400">
                      Community stories
                    </p>
                  </div>
                </div>

                <Link
                  href="/blog"
                  aria-label="Read featured articles"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-700 transition hover:bg-violet-600 hover:text-white"
                >
                  <ArrowUpRight size={18} />
                </Link>
              </div>
            </div>
          </div>

          {/* Floating topic card */}
          <div className="absolute -left-1 bottom-16 z-20 hidden rounded-2xl border border-white/80 bg-white/90 p-4 shadow-xl backdrop-blur-xl sm:block lg:-left-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <Code2 size={21} />
              </div>

              <div>
                <p className="text-xs text-gray-400">Explore topics</p>
                <p className="text-sm font-semibold text-gray-900">
                  Developer world
                </p>
              </div>
            </div>
          </div>

          {/* Floating reading card */}
          <div className="absolute -right-1 top-14 z-20 hidden rounded-2xl border border-white/80 bg-white/90 p-4 shadow-xl backdrop-blur-xl sm:block lg:-right-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <BookOpen size={19} />
              </div>

              <div>
                <p className="text-xs text-gray-400">Your next read</p>
                <p className="text-sm font-semibold text-gray-900">
                  Something inspiring
                </p>
              </div>
            </div>
          </div>

          {/* Bottom decorative accent */}
          <div className="absolute -bottom-2 right-12 h-16 w-16 rounded-2xl bg-violet-300/50 blur-2xl" />
        </div>
      </div>
    </section>
  );
}
