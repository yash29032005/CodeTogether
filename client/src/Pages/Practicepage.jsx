import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../Components/Navbar";
import { PATTERNS, PROBLEMS } from "../data/problems";
import {
  fetchServerProgress,
  getRecord,
  loadPracticeState,
  mergeServerProgress,
  savePracticeState,
} from "../Utils/practiceStorage";

const DIFFICULTY_STYLES = {
  Easy: "text-green-400 border-green-800 bg-green-950/40",
  Medium: "text-yellow-300 border-yellow-800 bg-yellow-950/40",
  Hard: "text-red-300 border-red-800 bg-red-950/40",
};

const STATUS_LABEL = {
  todo: "Todo",
  attempted: "Attempted",
  solved: "Solved",
};

export default function PracticePage() {
  const [state, setState] = useState(loadPracticeState);
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [pattern, setPattern] = useState("All");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  // Merge in server-side progress when logged in; local state is the base.
  useEffect(() => {
    let cancelled = false;
    fetchServerProgress().then((records) => {
      if (cancelled || !records) return;
      setState((local) => {
        const merged = mergeServerProgress(local, records);
        if (merged !== local) savePracticeState(merged);
        return merged;
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const solvedCount = PROBLEMS.filter(
    (problem) => getRecord(state, problem.id).status === "solved"
  ).length;

  const visible = useMemo(
    () =>
      PROBLEMS.filter((problem) => {
        const record = getRecord(state, problem.id);
        if (bookmarkedOnly && !record.bookmarked) return false;
        if (difficulty !== "All" && problem.difficulty !== difficulty)
          return false;
        if (pattern !== "All" && problem.pattern !== pattern) return false;
        if (
          search &&
          !`${problem.title} ${problem.pattern}`
            .toLowerCase()
            .includes(search.toLowerCase())
        )
          return false;
        return true;
      }),
    [state, search, difficulty, pattern, bookmarkedOnly]
  );

  const toggleBookmark = (problemId) => {
    setState((prev) => {
      const record = getRecord(prev, problemId);
      const next = {
        ...prev,
        [problemId]: {
          ...record,
          bookmarked: !record.bookmarked,
          updatedAt: Date.now(),
        },
      };
      savePracticeState(next);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-24">
        <p className="text-sm font-semibold uppercase tracking-widest text-green-400">
          CodeTogether Practice
        </p>
        <h1 className="mt-2 bg-gradient-to-r from-purple-400 to-green-400 bg-clip-text text-4xl font-bold text-transparent">
          Sketch it. Solve it. Together.
        </h1>
        <p className="mt-3 max-w-2xl text-gray-300">
          A pattern-based DSA roadmap where every problem comes with a
          whiteboard, an AI coach that hints instead of spoiling, and a room
          you can share with a friend.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <div className="rounded-2xl border border-gray-800 bg-gray-900/70 px-4 py-3">
            <span className="text-2xl font-bold">{solvedCount}</span>
            <span className="text-gray-400"> / {PROBLEMS.length} solved</span>
            <div className="mt-2 h-2 w-48 overflow-hidden rounded-full bg-gray-800">
              <div
                className="h-full bg-gradient-to-r from-purple-600 to-green-500 transition-all"
                style={{
                  width: `${(solvedCount / PROBLEMS.length) * 100}%`,
                }}
              />
            </div>
          </div>
          <p className="text-sm text-gray-400">
            Progress saves on this device automatically, and syncs to your
            account when you are logged in.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search problems or patterns…"
            className="min-w-56 flex-1 rounded-xl border border-gray-800 bg-gray-900 px-4 py-2 text-sm outline-none ring-purple-800 focus:ring-2"
          />
          <select
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
            className="rounded-xl border border-gray-800 bg-gray-900 px-3 py-2 text-sm"
          >
            {["All", "Easy", "Medium", "Hard"].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select
            value={pattern}
            onChange={(event) => setPattern(event.target.value)}
            className="rounded-xl border border-gray-800 bg-gray-900 px-3 py-2 text-sm"
          >
            {["All", ...PATTERNS].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <button
            onClick={() => setBookmarkedOnly((value) => !value)}
            className={`rounded-xl border px-4 py-2 text-sm transition ${
              bookmarkedOnly
                ? "border-yellow-700 bg-yellow-950/50 text-yellow-200"
                : "border-gray-800 bg-gray-900 text-gray-300 hover:bg-green-900"
            }`}
          >
            ★ Bookmarked
          </button>
        </div>

        {PATTERNS.map((patternName) => {
          const problems = visible.filter(
            (problem) => problem.pattern === patternName
          );
          if (!problems.length) return null;
          const solvedInPattern = PROBLEMS.filter(
            (problem) =>
              problem.pattern === patternName &&
              getRecord(state, problem.id).status === "solved"
          ).length;
          const totalInPattern = PROBLEMS.filter(
            (problem) => problem.pattern === patternName
          ).length;
          return (
            <section key={patternName} className="mt-10">
              <h2 className="flex items-baseline gap-3 text-xl font-semibold">
                {patternName}
                <span className="text-sm font-normal text-gray-500">
                  {solvedInPattern}/{totalInPattern} solved
                </span>
              </h2>
              <div className="mt-3 overflow-hidden rounded-2xl border border-gray-800">
                {problems.map((problem) => {
                  const record = getRecord(state, problem.id);
                  return (
                    <div
                      key={problem.id}
                      className="flex items-center gap-3 border-b border-gray-900 bg-gray-950 px-4 py-3 last:border-b-0 hover:bg-gray-900/70"
                    >
                      <span
                        title={STATUS_LABEL[record.status]}
                        className={
                          record.status === "solved"
                            ? "text-green-400"
                            : record.status === "attempted"
                              ? "text-yellow-300"
                              : "text-gray-600"
                        }
                      >
                        {record.status === "solved" ? "●" : "○"}
                      </span>
                      <Link
                        to={`/practice/${problem.id}`}
                        className="min-w-0 flex-1 truncate font-medium hover:text-green-300"
                      >
                        {problem.title}
                      </Link>
                      <span className="hidden text-xs text-gray-500 sm:block">
                        {STATUS_LABEL[record.status]}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs ${DIFFICULTY_STYLES[problem.difficulty]}`}
                      >
                        {problem.difficulty}
                      </span>
                      <button
                        onClick={() => toggleBookmark(problem.id)}
                        title={
                          record.bookmarked ? "Remove bookmark" : "Bookmark"
                        }
                        className={
                          record.bookmarked
                            ? "text-yellow-300"
                            : "text-gray-600 hover:text-yellow-200"
                        }
                      >
                        ★
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {visible.length === 0 && (
          <p className="mt-12 text-center text-gray-400">
            No problems match those filters yet.
          </p>
        )}
      </main>
    </div>
  );
}
