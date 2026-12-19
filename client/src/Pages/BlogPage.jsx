import React from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, ClockIcon } from "@heroicons/react/24/outline";
import Navbar from "../Components/Navbar";
import { BLOG_POSTS } from "../data/blogPosts";
import { useSeo } from "../Utils/seo";

export function BlogFooter() {
  return (
    <footer className="mx-auto mt-16 flex max-w-6xl flex-col gap-3 border-t border-slate-900 px-5 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p>CodeTogether — DSA practice with visualization, notes, and revision.</p>
      <nav className="flex gap-5">
        <Link to="/blog" className="font-medium text-slate-400 hover:text-white">
          Blog
        </Link>
        <Link to="/analytics" className="font-medium text-slate-400 hover:text-white">
          Analytics
        </Link>
        <a
          href="https://github.com/yash29032005/CodeTogether"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-slate-400 hover:text-white"
        >
          GitHub
        </a>
      </nav>
    </footer>
  );
}

export default function BlogPage() {
  useSeo({
    title: "DSA & Coding Interview Blog — LeetCode and NeetCode Guides | CodeTogether",
    description:
      "Practical DSA guides: NeetCode 150 roadmap, Blind 75 vs NeetCode 250, LeetCode patterns cheat sheet, two pointers, sliding window, dynamic programming, and interview revision systems.",
    path: "/blog",
  });

  return (
    <div className="min-h-dvh bg-black text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 pb-10 pt-28 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
          CodeTogether Blog
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight">
          DSA &amp; Coding Interview Blog
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-400">
          Practical guides for LeetCode and NeetCode preparation: which problem
          list to follow, the patterns behind the Blind 75 and NeetCode 150,
          and how to revise so solutions actually stick before your interview.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col rounded-2xl border border-slate-800 bg-[#0d1117]/95 p-6 transition hover:border-emerald-900"
            >
              <div className="flex flex-wrap gap-1.5">
                {post.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h2 className="mt-4 text-lg font-semibold leading-snug">
                <Link to={`/blog/${post.slug}`} className="hover:text-emerald-300">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-400">
                {post.excerpt}
              </p>
              <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <ClockIcon className="h-3.5 w-3.5" />
                  {post.readingMinutes} min read
                </span>
                <time dateTime={post.date}>
                  {new Date(`${post.date}T00:00:00`).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </time>
              </div>
              <Link
                to={`/blog/${post.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
              >
                Read article <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>

        <section className="mt-14 rounded-2xl border border-slate-800 bg-[#0d1117]/95 p-8 sm:p-10">
          <h2 className="text-2xl font-bold">Practice what you just read</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            CodeTogether has the full NeetCode 75, 150, and 250 lists with a
            visualizer, sketchpad, your own-words notes, and revision stages —
            so every pattern you learn here turns into solved, remembered
            problems.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {[75, 150, 250].map((list) => (
              <Link
                key={list}
                to={`/editor?list=${list}`}
                className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Start NeetCode {list}
              </Link>
            ))}
          </div>
        </section>
      </main>
      <BlogFooter />
    </div>
  );
}
