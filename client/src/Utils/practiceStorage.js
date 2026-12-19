// Local-first persistence for CodeTogether Practice.
// Shape: { [problemId]: { status, bookmarked, notes, code, board,
//                          hintsRevealed, updatedAt } }
// When the user is logged in, the workspace also syncs each record to
// /api/practice/progress and merges whatever the server returns.

const KEY = "codetogether-practice-v1";

export const emptyRecord = () => ({
  status: "todo", // todo | attempted | solved
  bookmarked: false,
  notes: "",
  code: null, // null -> use the problem starter code
  board: null, // Excalidraw elements array
  hintsRevealed: 0,
  updatedAt: 0,
});

export function loadPracticeState() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function savePracticeState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full (large whiteboards) or unavailable: keep the app usable.
  }
}

export function getRecord(state, problemId) {
  return { ...emptyRecord(), ...(state[problemId] || {}) };
}

const apiBase = () => (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

/** Fetch server-side progress. Returns null when offline/unauthenticated. */
export async function fetchServerProgress() {
  if (!apiBase()) return null;
  try {
    const res = await fetch(`${apiBase()}/api/practice/progress`, {
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data.progress) ? data.progress : null;
  } catch {
    return null;
  }
}

/** Push one problem record to the server. Fire-and-forget with a boolean. */
export async function pushServerProgress(problemId, record) {
  if (!apiBase()) return false;
  try {
    const res = await fetch(
      `${apiBase()}/api/practice/progress/${encodeURIComponent(problemId)}`,
      {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Merge server records into local state, newest updatedAt wins per problem.
 * Returns the merged state (a new object when something changed).
 */
export function mergeServerProgress(localState, serverRecords) {
  if (!serverRecords?.length) return localState;
  let changed = false;
  const next = { ...localState };
  for (const record of serverRecords) {
    const { problemId, ...rest } = record;
    if (!problemId) continue;
    const local = next[problemId];
    const serverTime = rest.updatedAt
      ? new Date(rest.updatedAt).getTime()
      : 0;
    if (!local || serverTime > (local.updatedAt || 0)) {
      next[problemId] = { ...emptyRecord(), ...rest, updatedAt: serverTime };
      changed = true;
    }
  }
  return changed ? next : localState;
}
