import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRightIcon, CheckIcon } from "@heroicons/react/24/outline";
import { UserContext } from "../../Context/UserContext";
import { openLogin } from "../../Utils/api";

const INCLUDED = [
  "Google, GitHub, or verified email sign-in",
  "Persistent session and account-saved progress",
  "Visualizer, sketchpad, editor, coach, and rooms in one place",
  "LeetCode sync plus manual revision stages",
];

export default function Section3() {
  const { user, authLoading } = useContext(UserContext);
  const navigate = useNavigate();

  const start = () => {
    if (authLoading) return;
    if (user) navigate("/editor");
    else openLogin("/editor");
  };

  return (
    <section className="relative bg-black px-5 pb-24 pt-4 text-white sm:px-8">
      <div className="relative z-10 mx-auto grid max-w-6xl overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1117]/95 lg:grid-cols-[1fr_0.9fr]">
        <div className="p-8 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
            Start with one problem
          </p>
          <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight">
            Open Two Sum, see the hash map, and solve it properly.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-400">
            No separate practice page and no second editor. Sign in, choose a
            problem, and everything for that problem stays together.
          </p>
          <button
            type="button"
            onClick={start}
            disabled={authLoading}
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
          >
            {authLoading ? "Checking session…" : user ? "Open my workspace" : "Start Coding"}
            <ArrowRightIcon className="h-4 w-4" />
          </button>
          <p className="mt-3 text-xs text-slate-500">
            {user
              ? `Signed in as ${user.name}. Your last problem and notes are saved.`
              : "Your session stays signed in, and your work is saved to your account."}
          </p>
        </div>

        <div className="border-t border-slate-800 bg-slate-950/60 p-8 sm:p-10 lg:border-l lg:border-t-0">
          <h3 className="text-sm font-semibold">What you get</h3>
          <ul className="mt-5 space-y-3">
            {INCLUDED.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-6 text-slate-300">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-emerald-300">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-7 rounded-xl border border-slate-800 bg-[#0d1117] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Revision path
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs font-medium">
              {["Completed", "Revision 1", "Revision 2", "Revision 3", "Mastered"].map(
                (label, index) => (
                  <React.Fragment key={label}>
                    <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-200">
                      {label}
                    </span>
                    {index < 4 && <span className="text-slate-600">→</span>}
                  </React.Fragment>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <footer className="relative z-10 mx-auto mt-10 flex max-w-6xl flex-col gap-2 border-t border-slate-900 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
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
            View source on GitHub
          </a>
        </nav>
      </footer>
    </section>
  );
}
