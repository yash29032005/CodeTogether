import React from "react";
import { PencilSquareIcon } from "@heroicons/react/24/outline";

const PROMPTS = [
  "In my own words:",
  "Key trick:",
  "Mistake to avoid:",
  "When I see this again:",
];

export default function NotesPanel({ problem, notes, noteUpdatedAt, onChange }) {
  const insertPrompt = (prompt) => {
    const prefix = notes.trim() ? `${notes.replace(/\s+$/, "")}\n\n` : "";
    onChange(`${prefix}${prompt} `);
  };

  const words = notes.trim() ? notes.trim().split(/\s+/).length : 0;

  return (
    <div className="flex h-full min-h-0 flex-col p-4">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-violet-500/10 text-violet-300">
          <PencilSquareIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-white">My note</h2>
          <p className="mt-0.5 text-xs leading-5 text-slate-400">
            Explain {problem.title} in your own language. Future-you should
            understand it without reopening the solution.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => insertPrompt(prompt)}
            className="rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-violet-700 hover:text-violet-200"
          >
            {prompt.replace(":", "")}
          </button>
        ))}
      </div>

      <textarea
        value={notes}
        onChange={(event) => onChange(event.target.value)}
        placeholder={`Example: For ${problem.title}, first I check… because…`}
        className="mt-3 min-h-0 flex-1 resize-none rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-sm leading-6 text-slate-100 placeholder:text-slate-600 outline-none transition focus:border-violet-600 focus:ring-2 focus:ring-violet-500/15"
      />

      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
        <span>{words} word{words === 1 ? "" : "s"} · autosaved to your account</span>
        {noteUpdatedAt && (
          <span>
            Edited {new Date(noteUpdatedAt).toLocaleDateString([], { day: "numeric", month: "short" })}
          </span>
        )}
      </div>
    </div>
  );
}
