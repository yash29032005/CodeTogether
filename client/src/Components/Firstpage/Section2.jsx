import React from "react";
import {
  ArrowPathIcon,
  ChartBarIcon,
  CodeBracketIcon,
  EyeIcon,
  PencilSquareIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";

const STEPS = [
  {
    number: "01",
    icon: EyeIcon,
    title: "See the structure first",
    description:
      "Two Sum opens with an array and hash map. Stack, tree, linked-list, and DP problems each start with the structure they actually use. Change the numbers and step through it.",
  },
  {
    number: "02",
    icon: PencilSquareIcon,
    title: "Sketch, then code",
    description:
      "Use the built-in sketchpad for a dry run, write JavaScript in Monaco, and run real tests without leaving the problem.",
  },
  {
    number: "03",
    icon: ArrowPathIcon,
    title: "Revise on purpose",
    description:
      "Move each problem from Completed to Revision 1, 2, 3, and Mastered. Your own-words note is waiting when you return.",
  },
];

const FEATURES = [
  {
    icon: CodeBracketIcon,
    title: "NeetCode 75, 150, and 250",
    description: "Pick your roadmap size and work through 18 patterns, from hashing and pointers to graphs, DP, and bit manipulation.",
  },
  {
    icon: ChartBarIcon,
    title: "LeetCode-aware progress",
    description: "Sync recent accepted problems or import a solved list once to backfill older completions.",
  },
  {
    icon: UserGroupIcon,
    title: "Rooms when you need them",
    description: "Share a room code for chat, live code and sketch sync, and see who is editing or drawing.",
  },
];

export default function Section2() {
  return (
    <section className="relative bg-black px-5 py-24 text-white sm:px-8">
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
            How CodeTogether works
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Built around how DSA practice actually sticks
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-400">
            Most practice tools separate the problem, the whiteboard, the
            editor, and your revision notes. CodeTogether keeps them in one
            signed-in workspace, so the next session starts where the last
            one ended.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {STEPS.map((step) => (
            <article
              key={step.number}
              className="rounded-2xl border border-slate-800 bg-[#0d1117]/95 p-6"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/10 text-emerald-300">
                  <step.icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-slate-600">{step.number}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{step.description}</p>
            </article>
          ))}
        </div>

        <div className="mt-4 grid overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1117]/95 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="border-b border-slate-800 p-6 lg:border-b-0 lg:border-r">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Example · Two Sum
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[2, 7, 11, 15].map((value, index) => (
                <div key={value} className="flex flex-col items-center">
                  <span
                    className={`grid h-14 w-14 place-items-center rounded-xl border text-base font-bold ${
                      index <= 1
                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-100"
                        : "border-slate-700 bg-slate-900 text-slate-200"
                    }`}
                  >
                    {value}
                  </span>
                  <span className="mt-1 text-[10px] text-slate-500">index {index}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-lg border border-violet-900 bg-violet-950/40 px-3 py-1.5 font-mono text-violet-100">
                map: 2 → 0
              </span>
              <span className="text-slate-500">then check</span>
              <span className="rounded-lg bg-slate-900 px-3 py-1.5 font-mono text-slate-200">
                9 - 7 = 2
              </span>
              <span className="font-medium text-emerald-300">found</span>
            </div>
            <p className="mt-5 max-w-xl text-sm leading-6 text-slate-400">
              That is the whole idea, visible before the code: store what you
              have seen, then look for the complement.
            </p>
          </div>

          <div className="divide-y divide-slate-800">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="flex gap-4 p-6">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-900 text-emerald-300">
                  <feature.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-400">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
