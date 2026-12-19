import React, { useEffect, useRef, useState } from "react";
import { PaperAirplaneIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { apiFetch } from "../../Utils/api";

const MODES = [
  { id: "hint", label: "Hint" },
  { id: "pattern", label: "Pattern" },
  { id: "review", label: "Review code" },
  { id: "complexity", label: "Complexity" },
  { id: "board", label: "Read sketch" },
];

function fallbackAnswer(mode, problem, hintLevel) {
  switch (mode) {
    case "pattern":
      return `This is a ${problem.pattern} problem using ${problem.dataStructure}. Target: ${problem.targetComplexity}. Use the visualizer first, then write the invariant in your note.`;
    case "review":
      return "AI review is unavailable right now. Run the tests, then check empty input, duplicates, and off-by-one bounds.";
    case "complexity":
      return `Aim for ${problem.targetComplexity}. Count how often each element is visited; nested scans usually point to a map, pointers, or a window.`;
    case "board":
      return "Check that your sketch shows the input shape, the core data structure, one dry run, and the edge cases.";
    case "hint":
    default: {
      const index = Math.min(hintLevel - 1, problem.hints.length - 1);
      return `Hint ${index + 1}: ${problem.hints[index]}`;
    }
  }
}

export default function AiCoach({ problem, code, getBoardSummary }) {
  const [messages, setMessages] = useState([
    {
      from: "coach",
      text: "I’ll nudge you level by level instead of handing over the solution. Ask for a hint or explain where you are stuck.",
    },
  ]);
  const [question, setQuestion] = useState("");
  const [hintLevel, setHintLevel] = useState(1);
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const ask = async (mode, text) => {
    if (busy) return;
    const label = text || MODES.find((item) => item.id === mode)?.label || "Help";
    setMessages((prev) => [...prev, { from: "you", text: label }]);
    setBusy(true);

    const level = Math.min(hintLevel, problem.hints.length);
    let answer = null;
    try {
      const data = await apiFetch("/api/ai/coach", {
        method: "POST",
        body: JSON.stringify({
          mode,
          question: text || "",
          hintLevel: level,
          problem: {
            title: problem.title,
            pattern: problem.pattern,
            difficulty: problem.difficulty,
            statement: problem.statement,
            hints: problem.hints,
            targetComplexity: problem.targetComplexity,
          },
          code,
          boardSummary: getBoardSummary ? getBoardSummary() : "",
        }),
      });
      answer = data.result || null;
    } catch {
      answer = null;
    }

    if (!answer) answer = fallbackAnswer(mode, problem, level);
    if (mode === "hint") {
      setHintLevel((value) => Math.min(value + 1, problem.hints.length + 1));
    }
    setMessages((prev) => [...prev, { from: "coach", text: answer }]);
    setBusy(false);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-slate-800 p-3">
        <div className="flex items-center gap-2">
          <SparklesIcon className="h-4 w-4 text-violet-300" />
          <h2 className="text-sm font-semibold text-white">AI coach</h2>
          <span className="ml-auto text-[11px] text-slate-500">Hint-first</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              disabled={busy}
              onClick={() => ask(mode.id)}
              className="rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-violet-700 hover:text-violet-200 disabled:opacity-50"
            >
              {mode.label}
              {mode.id === "hint" && hintLevel <= problem.hints.length ? ` ${hintLevel}` : ""}
            </button>
          ))}
        </div>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`max-w-[92%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm leading-6 ${
              message.from === "you"
                ? "ml-auto bg-emerald-700 text-white"
                : "border border-slate-800 bg-slate-900 text-slate-200"
            }`}
          >
            {message.text}
          </div>
        ))}
        {busy && <p className="text-xs text-slate-500">Coach is thinking…</p>}
      </div>

      <form
        className="flex gap-2 border-t border-slate-800 p-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!question.trim()) return;
          ask("question", question.trim());
          setQuestion("");
        }}
      >
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Where are you stuck?"
          className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-violet-600"
        />
        <button
          type="submit"
          disabled={busy || !question.trim()}
          className="grid w-10 place-items-center rounded-lg bg-violet-600 text-white transition hover:bg-violet-500 disabled:opacity-50"
          aria-label="Ask coach"
        >
          <PaperAirplaneIcon className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
