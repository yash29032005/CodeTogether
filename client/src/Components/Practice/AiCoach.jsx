import React, { useState } from "react";

// AI coach panel. Talks to POST /api/ai/coach (Gemini on the server,
// hint-first prompting). If the server or API key is unavailable it falls
// back to the problem's built-in progressive hints, so the panel always
// gives a useful answer.

const MODES = [
  { id: "hint", label: "Give me a hint" },
  { id: "pattern", label: "Explain the pattern" },
  { id: "review", label: "Review my code" },
  { id: "complexity", label: "Complexity check" },
  { id: "board", label: "Read my whiteboard" },
];

function fallbackAnswer(mode, problem, hintLevel) {
  switch (mode) {
    case "pattern":
      return `This is a ${problem.pattern} problem. Target: ${problem.targetComplexity}. Start from the hints below and sketch the data flow on the whiteboard before coding.`;
    case "review":
      return "AI review is unavailable right now (server or API key not configured). Self-check: run the tests, then re-read your code for edge cases like empty input, duplicates, and off-by-one bounds.";
    case "complexity":
      return `Aim for ${problem.targetComplexity}. Count how many times each element is visited in your solution; nested scans over the input usually mean it can be improved with a map, pointers, or a window.`;
    case "board":
      return "AI whiteboard reading is unavailable right now. Check your sketch covers: input shape, the core idea, a dry run on one example, and edge cases.";
    case "hint":
    default: {
      const hint = problem.hints[Math.min(hintLevel - 1, problem.hints.length - 1)];
      return `Hint ${Math.min(hintLevel, problem.hints.length)}: ${hint}`;
    }
  }
}

export default function AiCoach({ problem, code, getBoardSummary }) {
  const [messages, setMessages] = useState([
    {
      from: "coach",
      text: "I'm your coach, not a solution machine — I'll nudge you level by level. Pick an action or ask a question.",
    },
  ]);
  const [question, setQuestion] = useState("");
  const [hintLevel, setHintLevel] = useState(1);
  const [busy, setBusy] = useState(false);

  const ask = async (mode, text) => {
    if (busy) return;
    const label =
      text || MODES.find((m) => m.id === mode)?.label || "Help";
    setMessages((prev) => [...prev, { from: "you", text: label }]);
    setBusy(true);

    const levelForThisAsk = Math.min(hintLevel, problem.hints.length);
    let answer = null;
    const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
    if (apiBase) {
      try {
        const res = await fetch(`${apiBase}/api/ai/coach`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            mode,
            question: text || "",
            hintLevel: levelForThisAsk,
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
        if (res.ok) {
          const data = await res.json();
          answer = data.result || null;
        }
      } catch {
        answer = null;
      }
    }
    if (!answer) answer = fallbackAnswer(mode, problem, levelForThisAsk);
    if (mode === "hint") {
      setHintLevel((level) => Math.min(level + 1, problem.hints.length + 1));
    }
    setMessages((prev) => [...prev, { from: "coach", text: answer }]);
    setBusy(false);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap gap-2 p-3 pb-0">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            onClick={() => ask(mode.id)}
            disabled={busy}
            className="rounded-full border border-purple-800 bg-purple-950/40 px-3 py-1 text-xs text-purple-100 transition hover:bg-green-900 disabled:opacity-50"
          >
            {mode.label}
            {mode.id === "hint" && hintLevel <= problem.hints.length
              ? ` (level ${hintLevel})`
              : ""}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`max-w-[92%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
              message.from === "you"
                ? "ml-auto bg-blue-950 text-white"
                : "bg-gray-800 text-gray-100"
            }`}
          >
            {message.text}
          </div>
        ))}
        {busy && <p className="text-xs text-gray-400">Coach is thinking…</p>}
      </div>

      <form
        className="flex gap-2 p-3 pt-0"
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
          placeholder="Ask about this problem…"
          className="min-w-0 flex-1 rounded-xl bg-gray-900 px-3 py-2 text-sm text-white outline-none ring-purple-800 focus:ring-2"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-xl bg-gray-900 px-4 py-2 text-sm text-white transition hover:bg-green-900 disabled:opacity-50"
        >
          Ask
        </button>
      </form>
    </div>
  );
}
