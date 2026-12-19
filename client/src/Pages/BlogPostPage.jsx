import React, { useMemo } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeftIcon, ArrowRightIcon, ClockIcon } from "@heroicons/react/24/outline";
import Navbar from "../Components/Navbar";
import { BLOG_POSTS, getBlogPost } from "../data/blogPosts";
import { useSeo } from "../Utils/seo";
import { BlogFooter } from "./BlogPage";

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = getBlogPost(slug);

  const jsonLd = useMemo(
    () =>
      post
        ? {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.description,
            datePublished: post.date,
            author: { "@type": "Organization", name: "CodeTogether" },
            publisher: { "@type": "Organization", name: "CodeTogether" },
            mainEntityOfPage: `${window.location.origin}/blog/${post.slug}`,
            keywords: post.keywords.join(", "),
          }
        : null,
    [post]
  );

  useSeo({
    title: post ? `${post.title} | CodeTogether` : "Blog | CodeTogether",
    description: post?.description || "DSA and coding interview guides from CodeTogether.",
    path: `/blog/${slug}`,
    type: "article",
    jsonLd,
  });

  if (!post) return <Navigate to="/blog" replace />;

  const related = BLOG_POSTS.filter((entry) => entry.slug !== post.slug).slice(0, 3);

  return (
    <div className="min-h-dvh bg-black text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 pb-10 pt-28 sm:px-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white"
        >
          <ArrowLeftIcon className="h-4 w-4" /> All articles
        </Link>

        <article className="mx-auto mt-8 max-w-3xl">
          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>
          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight">
            {post.title}
          </h1>
          <div className="mt-4 flex items-center gap-4 text-sm text-slate-500">
            <time dateTime={post.date}>
              {new Date(`${post.date}T00:00:00`).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="h-4 w-4" /> {post.readingMinutes} min read
            </span>
          </div>
          <p className="mt-6 text-lg leading-8 text-slate-300">{post.excerpt}</p>

          {post.sections.map((section) => (
            <section key={section.heading} className="mt-10">
              <h2 className="text-2xl font-bold tracking-tight">{section.heading}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={index} className="mt-4 leading-7 text-slate-300">
                  {paragraph}
                </p>
              ))}
              {section.list?.length > 0 && (
                <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-slate-300">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="mt-14 rounded-2xl border border-emerald-900/60 bg-emerald-950/20 p-8">
            <h2 className="text-xl font-bold">Turn this into solved problems</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Practice the NeetCode 75, 150, and 250 lists on CodeTogether with
              a visualizer, sketchpad, AI coach, live collaboration rooms, and
              revision stages that make solutions stick.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/editor?list=150"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Start practicing <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                to="/editor?list=75"
                className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
              >
                Blind 75 list
              </Link>
              <Link
                to="/editor?list=250"
                className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
              >
                NeetCode 250 list
              </Link>
            </div>
          </section>
        </article>

        <section className="mx-auto mt-16 max-w-3xl">
          <h2 className="text-xl font-bold">Keep reading</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {related.map((entry) => (
              <article
                key={entry.slug}
                className="rounded-2xl border border-slate-800 bg-[#0d1117]/95 p-5"
              >
                <h3 className="text-sm font-semibold leading-snug">
                  <Link to={`/blog/${entry.slug}`} className="hover:text-emerald-300">
                    {entry.title}
                  </Link>
                </h3>
                <p className="mt-2 text-xs leading-5 text-slate-400">{entry.excerpt}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <BlogFooter />
    </div>
  );
}
