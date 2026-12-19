import { apiFetch } from "./api";

// Local cache for the unified workspace. The account copy in MongoDB is the
// durable source of truth; this cache makes reopening instant and preserves
// work if a save request is interrupted.
const KEY = "codetogether-workspace-v2";
const LEGACY_KEY = "codetogether-practice-v1";

export const STATUS_OPTIONS = [
  { value: "todo", label: "Not started", shortLabel: "Todo" },
  { value: "attempted", label: "In progress", shortLabel: "Doing" },
  { value: "completed", label: "Completed", shortLabel: "Done" },
  { value: "revision-1", label: "Revision 1", shortLabel: "R1" },
  { value: "revision-2", label: "Revision 2", shortLabel: "R2" },
  { value: "revision-3", label: "Revision 3", shortLabel: "R3" },
  { value: "mastered", label: "Mastered", shortLabel: "Mastered" },
];

export const STATUS_RANK = Object.fromEntries(
  STATUS_OPTIONS.map((option, index) => [option.value, index])
);

export function normalizeStatus(status) {
  if (status === "solved") return "completed";
  return STATUS_RANK[status] === undefined ? "todo" : status;
}

export function statusLabel(status) {
  return (
    STATUS_OPTIONS.find((option) => option.value === normalizeStatus(status))?.label ||
    "Not started"
  );
}

export const emptyRecord = () => ({
  status: "todo",
  bookmarked: false,
  notes: "",
  noteUpdatedAt: null,
  code: null,
  board: null, // custom sketchpad strokes
  visualizer: null,
  hintsRevealed: 0,
  completedSource: "",
  completedAt: null,
  leetcodeSlug: "",
  updatedAt: 0,
});

function normalizeRecord(record = {}) {
  const board = Array.isArray(record.board)
    ? record.board.filter(
        (stroke) =>
          stroke &&
          Array.isArray(stroke.points) &&
          stroke.points.every(
            (point) => Number.isFinite(point?.x) && Number.isFinite(point?.y)
          )
      )
    : null;
  return {
    ...emptyRecord(),
    ...record,
    status: normalizeStatus(record.status),
    board: board?.length ? board : null,
  };
}

export function loadPracticeState() {
  try {
    const raw = localStorage.getItem(KEY) || localStorage.getItem(LEGACY_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).map(([problemId, record]) => [
        problemId,
        normalizeRecord(record),
      ])
    );
  } catch {
    return {};
  }
}

export function savePracticeState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage can fill with large sketches; the server copy still saves.
  }
}

export function getRecord(state, problemId) {
  return normalizeRecord(state?.[problemId] || {});
}

export async function fetchServerProgress() {
  try {
    const data = await apiFetch("/api/practice/progress");
    return Array.isArray(data.progress) ? data.progress : null;
  } catch {
    return null;
  }
}

export async function pushServerProgress(problemId, record) {
  try {
    await apiFetch(`/api/practice/progress/${encodeURIComponent(problemId)}`, {
      method: "PUT",
      body: JSON.stringify(record),
    });
    return true;
  } catch {
    return false;
  }
}

export function mergeServerProgress(localState, serverRecords) {
  if (!Array.isArray(serverRecords)) return localState;
  let changed = false;
  const next = { ...localState };

  for (const serverRecord of serverRecords) {
    const { problemId, ...rest } = serverRecord || {};
    if (!problemId) continue;
    const local = next[problemId];
    const serverTime = rest.updatedAt ? new Date(rest.updatedAt).getTime() : 0;
    const localTime = local?.updatedAt || 0;

    if (!local || serverTime >= localTime) {
      next[problemId] = normalizeRecord({ ...rest, updatedAt: serverTime });
      changed = true;
    } else if (
      STATUS_RANK[normalizeStatus(rest.status)] >
      STATUS_RANK[normalizeStatus(local.status)]
    ) {
      // A LeetCode sync from another device should still raise completion
      // status even if this device has a newer note/code edit.
      next[problemId] = normalizeRecord({
        ...local,
        status: rest.status,
        completedSource: rest.completedSource || local.completedSource,
        completedAt: rest.completedAt || local.completedAt,
      });
      changed = true;
    }
  }

  return changed ? next : localState;
}

export function replaceWithServerProgress(localState, serverRecords) {
  if (!Array.isArray(serverRecords)) return localState;
  const next = { ...localState };
  for (const serverRecord of serverRecords) {
    const { problemId, ...rest } = serverRecord || {};
    if (!problemId) continue;
    next[problemId] = normalizeRecord({
      ...getRecord(next, problemId),
      ...rest,
      updatedAt: rest.updatedAt ? new Date(rest.updatedAt).getTime() : Date.now(),
    });
  }
  return next;
}
