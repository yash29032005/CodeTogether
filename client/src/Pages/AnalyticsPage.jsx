import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../Components/Navbar";
import { apiFetch } from "../Utils/api";
import { useSeo } from "../Utils/seo";
import { BlogFooter } from "./BlogPage";

function formatNumber(value) {
  return new Intl.NumberFormat("en-IN").format(value || 0);
}

function formatDuration(seconds) {
  const total = Math.round(seconds || 0);
  if (total < 60) return `${total}s`;
  const minutes = Math.floor(total / 60);
  if (minutes < 60) return `${minutes}m ${total % 60}s`;
  const hours = Math.floor(minutes / 60);
  return `${formatNumber(hours)}h ${minutes % 60}m`;
}

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0d1117]/95 p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</p>
      {hint && <p className="mt-1 text-xs leading-5 text-slate-500">{hint}</p>}
    </div>
  );
}

const FEATURES = [
  "NeetCode 75, 150, and 250 catalogs with detailed statements, examples, and hints",
  "Unified workspace: editor, data-structure visualizer, sketchpad, AI coach, and notes",
  "Live collaboration rooms with synced code, drawing presence, and chat typing indicators",
  "Google, GitHub, and verified-email auth with persistent server-side sessions",
  "LeetCode sync/import plus Completed → Revision 1/2/3 → Mastered spaced revision",
  "First-party, privacy-conscious analytics (hashed visitor ids, no raw IPs)",
];

const STACK = [
  "React + Vite + Tailwind CSS",
  "Monaco editor",
  "Express + Socket.IO",
  "MongoDB + Redis sessions",
  "Brevo transactional email",
  "Gemini AI coach",
];

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useSeo({
    title: "CodeTogether Analytics — Users, Growth, and Practice Stats",
    description:
      "Live public analytics for CodeTogether: total views, unique visitors per day, growth, registered users, problems completed, and total practice time on the NeetCode 75/150/250 DSA platform.",
    path: "/analytics",
  });

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/analytics/summary")
      .then((summary) => {
        if (!cancelled) setData(summary);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Analytics are temporarily unavailable. Please try again shortly.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const maxViews = Math.max(1, ...(data?.daily || []).map((day) => day.views));
  const growth = data?.growth?.uniquesPercent ?? 0;

  return (
    <div className="min-h-dvh bg-black text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 pb-10 pt-28 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
          Public dashboard
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">
          CodeTogether Analytics
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-400">
          Real usage of the DSA practice platform, measured with first-party,
          privacy-conscious analytics. Every number below comes from actual
          visits — no estimates, no inflated counters.
        </p>

        {error && (
          <p className="mt-10 rounded-xl border border-red-900 bg-red-950/40 p-5 text-sm text-red-200">
            {error}
          </p>
        )}

        {!data && !error && (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
              />
            ))}
          </div>
        )}

        {data && (
          <>
            <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard
                label="Total page views"
                value={formatNumber(data.totalViews)}
                hint="All time, since analytics launched"
              />
              <StatCard
                label="Unique visitors"
                value={formatNumber(data.totalUniqueVisitors)}
                hint={`${formatNumber(data.uniqueToday)} today · ${formatNumber(
                  data.uniqueLast7Days
                )} last 7 days · ${formatNumber(data.uniqueLast30Days)} last 30 days`}
              />
              <StatCard
                label="Registered users"
                value={formatNumber(data.registeredUsers)}
                hint="Accounts created with Google, GitHub, or verified email"
              />
              <StatCard
                label="Problems completed"
                value={formatNumber(data.problemsCompleted)}
                hint="Marked completed or beyond, across all users"
              />
              <StatCard
                label="Total time on site"
                value={formatDuration(data.totalTimeSeconds)}
                hint="Visible, active time measured by heartbeat"
              />
              <StatCard
                label="Average session"
                value={formatDuration(data.averageSessionSeconds)}
                hint={`${formatNumber(data.totalSessions)} sessions measured`}
              />
            </section>

            <section className="mt-8 rounded-2xl border border-slate-800 bg-[#0d1117]/95 p-6 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">Growth — last 30 days</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Daily page views (bars) with unique visitors per day.
                  </p>
                </div>
                <p
                  className={`rounded-full border px-3 py-1 text-sm font-semibold ${
                    growth >= 0
                      ? "border-emerald-900 bg-emerald-950/50 text-emerald-300"
                      : "border-red-900 bg-red-950/50 text-red-300"
                  }`}
                >
                  {growth >= 0 ? "▲" : "▼"} {Math.abs(growth)}% unique visitors
                  <span className="font-normal text-slate-400"> vs previous 7 days</span>
                </p>
              </div>

              <div
                className="mt-8 flex h-44 items-end gap-1"
                role="img"
                aria-label="Bar chart of daily page views for the last 30 days"
              >
                {data.daily.map((day) => (
                  <div
                    key={day.day}
                    className="group relative flex-1"
                    title={`${day.day}: ${day.views} views, ${day.uniques} unique visitors`}
                  >
                    <div
                      className="w-full rounded-t bg-gradient-to-t from-emerald-700 to-emerald-400 transition group-hover:from-violet-700 group-hover:to-violet-400"
                      style={{ height: `${Math.max(3, (day.views / maxViews) * 176)}px` }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-slate-500">
                <span>{data.daily[0]?.day}</span>
                <span>{data.daily[data.daily.length - 1]?.day}</span>
              </div>

              <div className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
                <p className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <span className="block text-xs uppercase tracking-wider text-slate-500">
                    Unique visitors today
                  </span>
                  <span className="mt-1 block text-xl font-bold">
                    {formatNumber(data.uniqueToday)}
                  </span>
                </p>
                <p className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <span className="block text-xs uppercase tracking-wider text-slate-500">
                    Views growth (7d)
                  </span>
                  <span className="mt-1 block text-xl font-bold">
                    {data.growth.viewsPercent >= 0 ? "+" : ""}
                    {data.growth.viewsPercent}%
                  </span>
                </p>
                <p className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <span className="block text-xs uppercase tracking-wider text-slate-500">
                    Best day (30d)
                  </span>
                  <span className="mt-1 block text-xl font-bold">
                    {formatNumber(maxViews === 1 && !data.totalViews ? 0 : maxViews)} views
                  </span>
                </p>
              </div>
            </section>

            <section className="mt-8 grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-[#0d1117]/95 p-6 sm:p-8">
                <h2 className="text-xl font-bold">Most visited pages</h2>
                {data.topPages.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-400">
                    No page views recorded yet — data appears here as visitors arrive.
                  </p>
                ) : (
                  <ul className="mt-5 space-y-3">
                    {data.topPages.map((page) => (
                      <li
                        key={page.path}
                        className="flex items-center justify-between gap-4 text-sm"
                      >
                        <span className="truncate font-mono text-slate-300">
                          {page.path}
                        </span>
                        <span className="shrink-0 font-semibold text-emerald-300">
                          {formatNumber(page.views)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0d1117]/95 p-6 sm:p-8">
                <h2 className="text-xl font-bold">What CodeTogether is</h2>
                <ul className="mt-5 space-y-3 text-sm leading-6 text-slate-300">
                  {FEATURES.map((feature) => (
                    <li key={feature} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {STACK.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            <section className="mt-8 rounded-2xl border border-emerald-900/60 bg-emerald-950/20 p-8">
              <h2 className="text-xl font-bold">Try the workspace</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
                Open the NeetCode 150 list, visualize a hash map, sketch your
                approach, and invite a friend into a live room.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/editor?list=150"
                  className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
                >
                  Start practicing
                </Link>
                <Link
                  to="/blog"
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  Read the DSA blog
                </Link>
                <a
                  href="https://github.com/yash29032005/CodeTogether"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  View source on GitHub
                </a>
              </div>
            </section>
          </>
        )}
      </main>
      <BlogFooter />
    </div>
  );
}
