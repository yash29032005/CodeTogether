import React, { useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  ArrowPathIcon,
  ArrowUpTrayIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";
import { apiFetch } from "../../Utils/api";
import {
  STATUS_OPTIONS,
  getRecord,
  normalizeStatus,
  replaceWithServerProgress,
} from "../../Utils/practiceStorage";

export default function ProgressPanel({ user, setUser, problems, state, setState }) {
  const [username, setUsername] = useState(user?.leetcodeUsername || "");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [paste, setPaste] = useState("");
  const fileRef = useRef(null);

  const counts = useMemo(() => {
    const result = Object.fromEntries(STATUS_OPTIONS.map((option) => [option.value, 0]));
    problems.forEach((problem) => {
      result[normalizeStatus(getRecord(state, problem.id).status)] += 1;
    });
    return result;
  }, [problems, state]);

  const applyProgress = (progress) => {
    if (!Array.isArray(progress)) return;
    setState((local) => replaceWithServerProgress(local, progress));
  };

  const sync = async () => {
    if (!username.trim()) {
      setMessage("Enter your LeetCode username first.");
      return;
    }
    setBusy("sync");
    setMessage("");
    try {
      const data = await apiFetch("/api/practice/leetcode/sync", {
        method: "POST",
        body: JSON.stringify({ username: username.trim() }),
      });
      applyProgress(data.progress);
      if (data.user) setUser(data.user);
      setMessage(`${data.message} ${data.limitation}`);
      toast.success("LeetCode synced.");
    } catch (error) {
      setMessage(error.message);
      toast.error("LeetCode sync failed.");
    } finally {
      setBusy("");
    }
  };

  const importItems = async (items) => {
    if (!items.length) {
      setMessage("Paste or upload a solved-problem list first.");
      return;
    }
    setBusy("import");
    setMessage("");
    try {
      const data = await apiFetch("/api/practice/leetcode/import", {
        method: "POST",
        body: JSON.stringify({ items }),
      });
      applyProgress(data.progress);
      setMessage(data.message);
      setPaste("");
      toast.success("Solved list imported.");
    } catch (error) {
      setMessage(error.message);
      toast.error("Import failed.");
    } finally {
      setBusy("");
    }
  };

  const importPaste = () => {
    const trimmed = paste.trim();
    if (!trimmed) return importItems([]);
    try {
      const parsed = JSON.parse(trimmed);
      const items = Array.isArray(parsed) ? parsed : parsed.problems || parsed.solved || [];
      return importItems(items);
    } catch {
      return importItems(trimmed.split(/[\n,]+/).map((item) => item.trim()).filter(Boolean));
    }
  };

  const importFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const items = Array.isArray(parsed) ? parsed : parsed.problems || parsed.solved || [];
      await importItems(items);
    } catch {
      setMessage("That file is not a valid solved-problem JSON list.");
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="flex items-center gap-2">
        <ChartBarIcon className="h-5 w-5 text-emerald-400" />
        <h2 className="text-sm font-semibold text-white">Progress</h2>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {STATUS_OPTIONS.map((option) => (
          <div key={option.value} className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5">
            <p className="text-lg font-bold text-white">{counts[option.value]}</p>
            <p className="text-[11px] text-slate-500">{option.label}</p>
          </div>
        ))}
      </div>

      <section className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
        <h3 className="text-sm font-semibold text-white">LeetCode sync</h3>
        <p className="mt-1 text-xs leading-5 text-slate-400">
          Completed problems are marked automatically. Your manual Revision
          1, 2, 3, and Mastered statuses are never downgraded.
        </p>
        <label className="mt-3 block">
          <span className="mb-1.5 block text-xs font-medium text-slate-300">LeetCode username</span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="your-username"
            className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none focus:border-amber-500"
          />
        </label>
        <button
          type="button"
          onClick={sync}
          disabled={Boolean(busy)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
        >
          <ArrowPathIcon className={`h-4 w-4 ${busy === "sync" ? "animate-spin" : ""}`} />
          {busy === "sync" ? "Syncing…" : "Sync LeetCode"}
        </button>
        {user?.leetcodeLastSyncedAt && (
          <p className="mt-2 text-[11px] text-slate-500">
            Last synced {new Date(user.leetcodeLastSyncedAt).toLocaleString()}
          </p>
        )}
      </section>

      <section className="mt-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
        <h3 className="text-sm font-semibold text-white">Backfill older completions</h3>
        <p className="mt-1 text-xs leading-5 text-slate-400">
          LeetCode’s public profile only exposes the latest 20 accepted
          submissions. Paste problem slugs/titles or upload a solved JSON list
          once to import older work—no LeetCode cookie needed.
        </p>
        <textarea
          value={paste}
          onChange={(event) => setPaste(event.target.value)}
          placeholder={"two-sum\nvalid-anagram\nbinary-search"}
          className="mt-3 h-24 w-full resize-none rounded-lg border border-slate-800 bg-slate-900 p-3 font-mono text-xs text-white placeholder:text-slate-600 outline-none focus:border-amber-500"
        />
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={importPaste}
            disabled={Boolean(busy)}
            className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {busy === "import" ? "Importing…" : "Import list"}
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={Boolean(busy)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            <ArrowUpTrayIcon className="h-3.5 w-3.5" /> Upload JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importFile} />
        </div>
      </section>

      {message && (
        <p className="mt-3 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 text-xs leading-5 text-slate-300">
          {message}
        </p>
      )}
    </div>
  );
}
