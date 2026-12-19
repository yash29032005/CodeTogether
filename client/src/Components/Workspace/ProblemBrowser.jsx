import React, { useMemo, useState } from "react";
import { BookmarkIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolidIcon } from "@heroicons/react/24/solid";
import { LISTS, PATTERNS } from "../../data/problems";
import {
  STATUS_OPTIONS,
  getRecord,
  normalizeStatus,
  statusLabel,
} from "../../Utils/practiceStorage";

const DIFFICULTY_CLASS = {
  Easy: "border-emerald-900 bg-emerald-950/50 text-emerald-300",
  Medium: "border-amber-900 bg-amber-950/40 text-amber-200",
  Hard: "border-red-900 bg-red-950/40 text-red-200",
};

const STATUS_CLASS = {
  todo: "bg-slate-700",
  attempted: "bg-amber-400",
  completed: "bg-emerald-400",
  "revision-1": "bg-sky-400",
  "revision-2": "bg-violet-400",
  "revision-3": "bg-fuchsia-400",
  mastered: "bg-yellow-300",
};

const DONE = ["completed", "revision-1", "revision-2", "revision-3", "mastered"];

export default function ProblemBrowser({
  problems,
  list,
  onListChange,
  state,
  selectedId,
  onSelect,
  onToggleBookmark,
}) {
  const [search, setSearch] = useState("");
  const [pattern, setPattern] = useState("All patterns");
  const [status, setStatus] = useState("all");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const listProblems = useMemo(
    () => problems.filter((problem) => problem.lists?.includes(list)),
    [problems, list]
  );
  const listPatterns = useMemo(
    () => PATTERNS.filter((name) => listProblems.some((problem) => problem.pattern === name)),
    [listProblems]
  );
  const completedIn = (items) =>
    items.filter((problem) =>
      DONE.includes(normalizeStatus(getRecord(state, problem.id).status))
    ).length;
  const completedCount = completedIn(listProblems);

  const visible = useMemo(
    () =>
      listProblems.filter((problem) => {
        const record = getRecord(state, problem.id);
        if (bookmarkedOnly && !record.bookmarked) return false;
        if (pattern !== "All patterns" && problem.pattern !== pattern) return false;
        if (status !== "all" && normalizeStatus(record.status) !== status) return false;
        if (
          search &&
          !`${problem.title} ${problem.pattern} ${problem.dataStructure}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [bookmarkedOnly, pattern, listProblems, search, state, status]
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-slate-800 p-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">NeetCode roadmap</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {completedCount} of {listProblems.length} completed in NeetCode {list}
            </p>
          </div>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${listProblems.length ? (completedCount / listProblems.length) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1" role="tablist" aria-label="Problem list">
          {LISTS.map((option) => {
            const items = problems.filter((problem) => problem.lists?.includes(option.value));
            const done = completedIn(items);
            const active = list === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onListChange(option.value)}
                className={`rounded-md px-2 py-1.5 text-center transition ${
                  active ? "bg-emerald-600 text-white" : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                }`}
              >
                <span className="block text-xs font-semibold">NeetCode {option.value}</span>
                <span className={`block text-[10px] ${active ? "text-emerald-100" : "text-slate-500"}`}>
                  {done}/{items.length} done
                </span>
              </button>
            );
          })}
        </div>

        <label className="relative mt-3 block">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search problems"
            className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-600"
          />
        </label>

        <div className="mt-2 grid grid-cols-[1fr_1fr_auto] gap-2">
          <select
            value={pattern}
            onChange={(event) => setPattern(event.target.value)}
            className="min-w-0 rounded-lg border border-slate-800 bg-slate-950 px-2 py-2 text-xs text-slate-200 outline-none focus:border-emerald-600"
            aria-label="Filter by pattern"
          >
            {["All patterns", ...listPatterns].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="min-w-0 rounded-lg border border-slate-800 bg-slate-950 px-2 py-2 text-xs text-slate-200 outline-none focus:border-emerald-600"
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setBookmarkedOnly((value) => !value)}
            className={`grid w-9 place-items-center rounded-lg border transition ${
              bookmarkedOnly
                ? "border-amber-700 bg-amber-950/50 text-amber-300"
                : "border-slate-800 bg-slate-950 text-slate-400 hover:text-amber-300"
            }`}
            title="Bookmarked only"
          >
            {bookmarkedOnly ? (
              <BookmarkSolidIcon className="h-4 w-4" />
            ) : (
              <BookmarkIcon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {listPatterns.map((patternName) => {
          const group = visible.filter((problem) => problem.pattern === patternName);
          if (!group.length) return null;
          return (
            <section key={patternName} className="mb-3">
              <h3 className="px-2 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {patternName}
                <span className="ml-2 normal-case tracking-normal text-slate-600">
                  {completedIn(group)}/{group.length}
                </span>
              </h3>
              <div className="space-y-1">
                {group.map((problem) => {
                  const record = getRecord(state, problem.id);
                  const problemStatus = normalizeStatus(record.status);
                  const selected = problem.id === selectedId;
                  return (
                    <div
                      key={problem.id}
                      className={`group flex items-center gap-2 rounded-lg border px-2.5 py-2 transition ${
                        selected
                          ? "border-emerald-800 bg-emerald-950/35"
                          : "border-transparent hover:border-slate-800 hover:bg-slate-900"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${STATUS_CLASS[problemStatus]}`}
                        title={statusLabel(problemStatus)}
                      />
                      <button
                        type="button"
                        onClick={() => onSelect(problem.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <span className="block truncate text-sm font-medium text-slate-100">
                          {problem.title}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                          <span>{statusLabel(problemStatus)}</span>
                          {record.completedSource === "leetcode" && (
                            <span className="text-amber-300">LeetCode</span>
                          )}
                          {record.notes?.trim() && <span>Note saved</span>}
                        </span>
                      </button>
                      <span
                        className={`hidden shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-medium sm:inline ${DIFFICULTY_CLASS[problem.difficulty]}`}
                      >
                        {problem.difficulty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(problem.id)}
                        className={`shrink-0 rounded p-1 transition ${
                          record.bookmarked
                            ? "text-amber-300"
                            : "text-slate-600 hover:text-amber-300"
                        }`}
                        title={record.bookmarked ? "Remove bookmark" : "Bookmark"}
                      >
                        {record.bookmarked ? (
                          <BookmarkSolidIcon className="h-4 w-4" />
                        ) : (
                          <BookmarkIcon className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {!visible.length && (
          <p className="px-3 py-10 text-center text-sm text-slate-500">
            No problems match these filters.
          </p>
        )}
      </div>
    </div>
  );
}
