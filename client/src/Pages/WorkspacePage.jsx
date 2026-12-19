import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import "../Utils/monaco";
import {
  ArrowRightOnRectangleIcon,
  BookmarkIcon,
  CodeBracketIcon,
  PlayIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolidIcon } from "@heroicons/react/24/solid";
import { PROBLEMS, getProblem } from "../data/problems";
import {
  STATUS_OPTIONS,
  STATUS_RANK,
  fetchServerProgress,
  getRecord,
  loadPracticeState,
  mergeServerProgress,
  normalizeStatus,
  pushServerProgress,
  savePracticeState,
} from "../Utils/practiceStorage";
import { runTests } from "../Utils/runTests";
import socket from "../Socket/socket";
import ProblemBrowser from "../Components/Workspace/ProblemBrowser";
import NotesPanel from "../Components/Workspace/NotesPanel";
import Visualizer from "../Components/Workspace/Visualizer";
import Sketchpad from "../Components/Workspace/Sketchpad";
import RoomPanel from "../Components/Workspace/RoomPanel";
import ProgressPanel from "../Components/Workspace/ProgressPanel";
import AiCoach from "../Components/Practice/AiCoach";

const LAST_PROBLEM_KEY = "codetogether-last-problem";
const LIST_KEY = "codetogether-neetcode-list";

function makeRoomCode() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () =>
    alphabet.charAt(Math.floor(Math.random() * alphabet.length))
  ).join("");
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "bg-slate-800 text-white shadow-sm"
          : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
      }`}
    >
      {children}
    </button>
  );
}

function initials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "CT"
  );
}

export default function WorkspacePage({ user, setUser, logout }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedProblem = searchParams.get("problem");
  const initialProblem =
    getProblem(requestedProblem)?.id ||
    getProblem(localStorage.getItem(LAST_PROBLEM_KEY))?.id ||
    "two-sum";

  const [selectedId, setSelectedId] = useState(initialProblem);
  const initialList = [75, 150, 250].includes(Number(searchParams.get("list")))
    ? Number(searchParams.get("list"))
    : [75, 150, 250].includes(Number(localStorage.getItem(LIST_KEY)))
      ? Number(localStorage.getItem(LIST_KEY))
      : 150;
  const [list, setList] = useState(initialList);
  const listProblems = useMemo(
    () => PROBLEMS.filter((item) => item.lists?.includes(list)),
    [list]
  );
  const changeList = (value) => {
    setList(value);
    localStorage.setItem(LIST_KEY, String(value));
    const next = new URLSearchParams(searchParams);
    next.set("list", String(value));
    setSearchParams(next, { replace: true });
  };
  const problem = getProblem(selectedId) || PROBLEMS[0];
  const [state, setState] = useState(loadPracticeState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const record = useMemo(() => getRecord(state, problem.id), [state, problem.id]);
  const code = record.code ?? problem.starter;

  const [leftTab, setLeftTab] = useState("problems");
  const [centerTab, setCenterTab] = useState("code");
  const [rightTab, setRightTab] = useState("coach");
  const [mobileTab, setMobileTab] = useState("code");
  const [testRun, setTestRun] = useState(null);
  const [running, setRunning] = useState(false);
  const [saveState, setSaveState] = useState("saved");
  const pushTimer = useRef(null);

  const initialRoom = (searchParams.get("room") || searchParams.get("roomId") || "")
    .trim()
    .toUpperCase();
  const [roomCode, setRoomCode] = useState(initialRoom);
  const [joinedRoom, setJoinedRoom] = useState(initialRoom || null);
  const [presence, setPresence] = useState([]);
  const [chat, setChat] = useState([]);
  const [sharedCode, setSharedCode] = useState(null);
  const [roomNotice, setRoomNotice] = useState("");
  const [activity, setActivity] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);
  const username = user?.name || "Coder";
  const problemRef = useRef(problem);
  problemRef.current = problem;
  const codeEmitTimer = useRef(null);
  const activityEmitAt = useRef(0);
  const typingEmitAt = useRef(0);

  const emitActivity = useCallback(
    (kind) => {
      if (!joinedRoom) return;
      const now = Date.now();
      if (now - activityEmitAt.current < 1200) return;
      activityEmitAt.current = now;
      socket.emit("workspace-activity", {
        roomId: joinedRoom,
        kind,
        problemId: problemRef.current.id,
        username,
      });
    },
    [joinedRoom, username]
  );

  // Activity and typing indicators expire on their own.
  useEffect(() => {
    if (!activity) return undefined;
    const timer = window.setTimeout(() => setActivity(null), 3500);
    return () => window.clearTimeout(timer);
  }, [activity]);
  useEffect(() => {
    if (!typingUsers.length) return undefined;
    const timer = window.setTimeout(() => setTypingUsers([]), 3500);
    return () => window.clearTimeout(timer);
  }, [typingUsers]);

  const updateRecord = useCallback(
    (problemId, patch, { push = true } = {}) => {
      const nextRecord = {
        ...getRecord(stateRef.current, problemId),
        ...patch,
        status: normalizeStatus(patch.status ?? getRecord(stateRef.current, problemId).status),
        updatedAt: Date.now(),
      };
      const nextState = { ...stateRef.current, [problemId]: nextRecord };
      stateRef.current = nextState;
      setState(nextState);
      savePracticeState(nextState);

      if (push) {
        setSaveState("saving");
        window.clearTimeout(pushTimer.current);
        pushTimer.current = window.setTimeout(async () => {
          const ok = await pushServerProgress(problemId, nextRecord);
          setSaveState(ok ? "saved" : "offline");
        }, 700);
      }
      return nextRecord;
    },
    []
  );

  const updateCurrent = useCallback(
    (patch, options) => updateRecord(problem.id, patch, options),
    [problem.id, updateRecord]
  );

  // Load the durable account copy, then push any newer local work up. This is
  // what restores code, notes, status, sketch, and visualizer input when the
  // user returns on another day or device.
  useEffect(() => {
    let cancelled = false;
    fetchServerProgress().then(async (records) => {
      if (cancelled || !records) return;
      const merged = mergeServerProgress(stateRef.current, records);
      if (merged !== stateRef.current) {
        stateRef.current = merged;
        setState(merged);
        savePracticeState(merged);
      }

      const serverById = new Map(records.map((item) => [item.problemId, item]));
      const localRecords = Object.entries(stateRef.current).filter(
        ([, item]) => item?.updatedAt
      );
      for (const [problemId, localRecord] of localRecords) {
        const serverRecord = serverById.get(problemId);
        const serverTime = serverRecord?.updatedAt
          ? new Date(serverRecord.updatedAt).getTime()
          : 0;
        if (!serverRecord || localRecord.updatedAt > serverTime) {
          // Sequential pushes avoid hammering the API on first login.
          await pushServerProgress(problemId, localRecord);
        }
      }
      if (!cancelled) setSaveState("saved");
    });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    localStorage.setItem(LAST_PROBLEM_KEY, problem.id);
    setTestRun(null);
  }, [problem.id]);

  const selectProblem = useCallback(
    (problemId) => {
      if (!getProblem(problemId)) return;
      setSelectedId(problemId);
      const next = new URLSearchParams(searchParams);
      next.set("problem", problemId);
      setSearchParams(next, { replace: true });
      setLeftTab("problem");
      setMobileTab("problem");
      if (joinedRoom) {
        socket.emit("workspace-context-update", {
          roomId: joinedRoom,
          problemId,
          username,
        });
      }
    },
    [joinedRoom, searchParams, setSearchParams, username]
  );

  useEffect(() => {
    if (!joinedRoom) return undefined;
    if (!socket.connected) socket.connect();

    const onUsers = (users) => setPresence(Array.isArray(users) ? users : []);
    const onHistory = (history) => setChat(Array.isArray(history) ? history : []);
    const onChat = (message) => setChat((prev) => [...prev.slice(-149), message]);
    const onBoard = ({ board, elements, username: from }) => {
      if (from === username) return;
      const strokes = board || elements;
      if (Array.isArray(strokes)) updateCurrent({ board: strokes }, { push: false });
    };
    const onContext = ({ problemId, username: from }) => {
      if (from !== username && problemId && problemId !== problem.id) {
        const other = getProblem(problemId);
        setRoomNotice(
          `${from} opened ${other?.title || problemId}. Select it from Problems to work on the same question.`
        );
      }
    };
    const onSharedCode = ({ code: incoming, username: from }) => {
      if (from !== username) setSharedCode({ code: incoming, from });
    };
    const onCodeUpdate = ({ code: incoming, problemId, username: from }) => {
      if (from === username || typeof incoming !== "string") return;
      if (problemId && problemId !== problemRef.current.id) return;
      updateRecord(problemRef.current.id, { code: incoming }, { push: false });
      setActivity({ username: from, kind: "editing", at: Date.now() });
    };
    const onActivity = ({ kind, username: from }) => {
      if (from && from !== username) {
        setActivity({ username: from, kind, at: Date.now() });
      }
    };
    const onTyping = ({ username: from, typing }) => {
      if (!from || from === username) return;
      setTypingUsers((prev) =>
        typing
          ? [...new Set([...prev, from])]
          : prev.filter((name) => name !== from)
      );
    };
    const onState = ({ board, problemId, code: roomCode, codeProblemId }) => {
      if (Array.isArray(board) && board.length) {
        updateCurrent({ board }, { push: false });
      }
      if (
        typeof roomCode === "string" &&
        roomCode &&
        (!codeProblemId || codeProblemId === problemRef.current.id)
      ) {
        updateRecord(problemRef.current.id, { code: roomCode }, { push: false });
      }
      if (problemId && problemId !== problem.id) {
        const other = getProblem(problemId);
        setRoomNotice(
          `This room is currently on ${other?.title || problemId}. The shared sketch is loaded.`
        );
      }
    };

    socket.on("room-users", onUsers);
    socket.on("chat-history", onHistory);
    socket.on("chat-update", onChat);
    socket.on("workspace-board-update", onBoard);
    socket.on("workspace-context-update", onContext);
    socket.on("workspace-code-share", onSharedCode);
    socket.on("workspace-code-update", onCodeUpdate);
    socket.on("workspace-activity", onActivity);
    socket.on("chat-typing", onTyping);
    socket.on("workspace-state", onState);
    socket.emit("workspace-join", {
      roomId: joinedRoom,
      username,
      problemId: problem.id,
    });

    return () => {
      socket.off("room-users", onUsers);
      socket.off("chat-history", onHistory);
      socket.off("chat-update", onChat);
      socket.off("workspace-board-update", onBoard);
      socket.off("workspace-context-update", onContext);
      socket.off("workspace-code-share", onSharedCode);
      socket.off("workspace-code-update", onCodeUpdate);
      socket.off("workspace-activity", onActivity);
      socket.off("chat-typing", onTyping);
      socket.off("workspace-state", onState);
      socket.emit("leave-room");
    };
    // Re-join only when the room changes; problem changes use context events.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joinedRoom, username]);

  const joinRoom = (value) => {
    const cleaned = String(value || "").trim().toUpperCase();
    if (!cleaned) return;
    setRoomCode(cleaned);
    setJoinedRoom(cleaned);
    setRoomNotice("");
    setRightTab("room");
    setMobileTab("room");
    const next = new URLSearchParams(searchParams);
    next.set("problem", problem.id);
    next.set("room", cleaned);
    setSearchParams(next, { replace: true });
  };

  const leaveRoom = () => {
    socket.emit("leave-room");
    setJoinedRoom(null);
    setPresence([]);
    setChat([]);
    setSharedCode(null);
    setActivity(null);
    setTypingUsers([]);
    const next = new URLSearchParams(searchParams);
    next.delete("room");
    next.delete("roomId");
    setSearchParams(next, { replace: true });
  };

  const handleBoardChange = (strokes) => {
    updateCurrent({ board: strokes });
    emitActivity("drawing");
    if (joinedRoom) {
      socket.emit("workspace-board-update", {
        roomId: joinedRoom,
        problemId: problem.id,
        board: strokes,
        elements: strokes,
        username,
      });
    }
  };

  const handleCodeChange = (value) => {
    const nextCode = value ?? "";
    updateCurrent({ code: nextCode });
    if (!joinedRoom) return;
    emitActivity("editing");
    window.clearTimeout(codeEmitTimer.current);
    codeEmitTimer.current = window.setTimeout(() => {
      socket.emit("workspace-code-update", {
        roomId: joinedRoom,
        problemId: problem.id,
        code: nextCode,
        username,
      });
    }, 350);
  };

  const handleTyping = (typing) => {
    if (!joinedRoom) return;
    const now = Date.now();
    if (typing && now - typingEmitAt.current < 1500) return;
    typingEmitAt.current = now;
    socket.emit("chat-typing", { roomId: joinedRoom, username, typing });
  };

  const runProblemTests = async () => {
    if (!problem.tests?.length) {
      setTestRun({
        error:
          "No built-in tests for this problem yet — dry-run your code against the examples in the Problem tab, or solve it on LeetCode and sync your progress.",
      });
      return;
    }
    setRunning(true);
    setTestRun(null);
    const outcome = await runTests({
      code,
      functionName: problem.functionName,
      tests: problem.tests,
    });
    setRunning(false);
    setTestRun(outcome);
    if (outcome.results) {
      const allPassed = outcome.results.every((result) => result.passed);
      const currentStatus = normalizeStatus(record.status);
      updateCurrent({
        code,
        status: allPassed
          ? STATUS_RANK[currentStatus] >= STATUS_RANK.completed
            ? currentStatus
            : "completed"
          : currentStatus === "todo"
            ? "attempted"
            : currentStatus,
        ...(allPassed ? { completedSource: "codetogether", completedAt: new Date().toISOString() } : {}),
      });
    }
  };

  const chooseMobileTab = (tab) => {
    setMobileTab(tab);
    if (["problems", "problem", "notes"].includes(tab)) setLeftTab(tab);
    if (["code", "visualize", "sketch"].includes(tab)) setCenterTab(tab);
    if (["coach", "room", "progress"].includes(tab)) setRightTab(tab);
  };

  const leftVisible = ["problems", "problem", "notes"].includes(mobileTab);
  const centerVisible = ["code", "visualize", "sketch"].includes(mobileTab);
  const rightVisible = ["coach", "room", "progress"].includes(mobileTab);
  const formatValue = (value) => JSON.stringify(value);

  return (
    <div className="workspace-shell flex flex-col bg-[#07090d] text-white">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-slate-800 bg-[#0d1117] px-3 sm:px-4">
        <Link to="/" className="flex shrink-0 items-center gap-2 font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400">
            <CodeBracketIcon className="h-5 w-5" />
          </span>
          <span className="hidden xl:inline">Code<span className="text-emerald-400">Together</span></span>
        </Link>

        <span className="hidden h-6 w-px bg-slate-800 sm:block" />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-sm font-semibold sm:text-base">{problem.title}</h1>
            <span className="hidden shrink-0 rounded-full border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300 md:inline">
              {problem.pattern}
            </span>
            <span className="hidden shrink-0 rounded-full border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300 lg:inline">
              {problem.dataStructure}
            </span>
          </div>
          <p className="truncate text-[11px] text-slate-500">
            {problem.difficulty} · {saveState === "saving" ? "Saving…" : saveState === "offline" ? "Saved on this device" : "Saved to your account"}
            {joinedRoom ? ` · Room ${joinedRoom}` : ""}
          </p>
        </div>

        {activity && joinedRoom && (
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-violet-900 bg-violet-950/50 py-1 pl-1 pr-2.5 text-[11px] font-medium text-violet-100 md:flex">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-violet-600 text-[9px] font-bold text-white">
              {initials(activity.username)}
            </span>
            {activity.username} is {activity.kind === "drawing" ? "drawing" : "editing code"}…
          </span>
        )}

        <select
          value={normalizeStatus(record.status)}
          onChange={(event) =>
            updateCurrent({
              status: event.target.value,
              ...(STATUS_RANK[event.target.value] >= STATUS_RANK.completed
                ? { completedAt: new Date().toISOString() }
                : {}),
            })
          }
          className="max-w-32 shrink-0 rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs font-medium text-white outline-none focus:border-emerald-600 sm:max-w-none sm:text-sm"
          aria-label="Problem status"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => updateCurrent({ bookmarked: !record.bookmarked })}
          className={`shrink-0 rounded-lg border border-slate-800 p-2 transition hover:bg-slate-900 ${
            record.bookmarked ? "text-amber-300" : "text-slate-400"
          }`}
          title={record.bookmarked ? "Remove bookmark" : "Bookmark"}
        >
          {record.bookmarked ? <BookmarkSolidIcon className="h-5 w-5" /> : <BookmarkIcon className="h-5 w-5" />}
        </button>

        <div className="flex shrink-0 items-center gap-2">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
          ) : (
            <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-600 text-xs font-bold">
              {initials(user?.name)}
            </span>
          )}
          <span className="hidden max-w-28 truncate text-sm font-medium xl:block">{user?.name}</span>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate("/");
            }}
            className="rounded-lg border border-slate-800 p-2 text-slate-400 transition hover:border-red-900 hover:text-red-200"
            title="Sign out"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5" />
          </button>
        </div>
      </header>

      <nav className="flex h-11 shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-800 bg-[#0d1117] px-2 lg:hidden">
        {[
          ["problems", "Problems"],
          ["problem", "Problem"],
          ["code", "Code"],
          ["visualize", "Visualize"],
          ["sketch", "Sketch"],
          ["notes", "Notes"],
          ["coach", "Coach"],
          ["room", joinedRoom ? `Room ${joinedRoom}` : "Room"],
          ["progress", "Progress"],
        ].map(([id, label]) => (
          <TabButton key={id} active={mobileTab === id} onClick={() => chooseMobileTab(id)}>
            {label}
          </TabButton>
        ))}
      </nav>

      <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)_340px]">
        <aside
          className={`${leftVisible ? "flex" : "hidden"} min-h-0 flex-col border-r border-slate-800 bg-[#0d1117] lg:flex`}
        >
          <div className="hidden shrink-0 gap-1 border-b border-slate-800 p-2 lg:flex">
            <TabButton active={leftTab === "problems"} onClick={() => setLeftTab("problems")}>Problems</TabButton>
            <TabButton active={leftTab === "problem"} onClick={() => setLeftTab("problem")}>Problem</TabButton>
            <TabButton active={leftTab === "notes"} onClick={() => setLeftTab("notes")}>My note</TabButton>
          </div>
          <div className="min-h-0 flex-1">
            {leftTab === "problems" && (
              <ProblemBrowser
                problems={PROBLEMS}
                list={list}
                onListChange={changeList}
                state={state}
                selectedId={problem.id}
                onSelect={selectProblem}
                onToggleBookmark={(problemId) => {
                  const item = getRecord(stateRef.current, problemId);
                  updateRecord(problemId, { bookmarked: !item.bookmarked });
                }}
              />
            )}
            {leftTab === "problem" && (
              <div className="h-full overflow-y-auto p-4">
                <h2 className="text-base font-semibold text-white">{problem.title}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(problem.lists || []).map((value) => (
                    <span key={value} className="rounded-full border border-violet-900 bg-violet-950/40 px-2 py-0.5 text-[11px] font-medium text-violet-200">
                      NeetCode {value}
                    </span>
                  ))}
                  <span className="rounded-full border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300">{problem.difficulty}</span>
                  <span className="rounded-full border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300">{problem.pattern}</span>
                  <span className="rounded-full border border-emerald-900 bg-emerald-950/40 px-2 py-0.5 text-[11px] text-emerald-300">{problem.dataStructure}</span>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-200">{problem.statement}</p>
                <h3 className="mt-5 text-sm font-semibold">Examples</h3>
                {problem.examples.map((example, index) => (
                  <div key={index} className="mt-3 rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs leading-5">
                    <p><span className="text-slate-500">Input: </span>{example.input}</p>
                    <p><span className="text-slate-500">Output: </span>{example.output}</p>
                  </div>
                ))}
                <p className="mt-3 text-xs text-slate-400">Target: {problem.targetComplexity}</p>
                <a
                  href={`https://leetcode.com/problems/${problem.leetcodeSlug}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-xs font-medium text-amber-300 hover:text-amber-200"
                >
                  Open matching LeetCode problem ↗
                </a>

                <h2 className="mt-6 text-sm font-semibold">Hints</h2>
                {problem.hints.slice(0, record.hintsRevealed).map((hint, index) => (
                  <p key={index} className="mt-2 rounded-xl border border-violet-900/70 bg-violet-950/30 p-3 text-sm leading-6 text-violet-100">
                    {index + 1}. {hint}
                  </p>
                ))}
                {record.hintsRevealed < problem.hints.length && (
                  <button
                    type="button"
                    onClick={() => updateCurrent({ hintsRevealed: record.hintsRevealed + 1 })}
                    className="mt-3 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
                  >
                    Reveal hint {record.hintsRevealed + 1} of {problem.hints.length}
                  </button>
                )}
              </div>
            )}
            {leftTab === "notes" && (
              <NotesPanel
                problem={problem}
                notes={record.notes || ""}
                noteUpdatedAt={record.noteUpdatedAt}
                onChange={(notes) =>
                  updateCurrent({ notes, noteUpdatedAt: new Date().toISOString() })
                }
              />
            )}
          </div>
        </aside>

        <section
          className={`${centerVisible ? "flex" : "hidden"} min-h-0 min-w-0 flex-col bg-[#0b0f14] lg:flex`}
        >
          <div className="hidden shrink-0 items-center gap-1 border-b border-slate-800 bg-[#0d1117] p-2 lg:flex">
            <TabButton active={centerTab === "code"} onClick={() => setCenterTab("code")}>Code</TabButton>
            <TabButton active={centerTab === "visualize"} onClick={() => setCenterTab("visualize")}>Visualize</TabButton>
            <TabButton active={centerTab === "sketch"} onClick={() => setCenterTab("sketch")}>Sketch</TabButton>
            <span className="ml-auto hidden text-[11px] text-slate-500 xl:block">
              One workspace for solving, seeing, and drawing the idea
            </span>
          </div>

          <div className="min-h-0 flex-1">
            {centerTab === "code" && (
              <div className="flex h-full min-h-0 flex-col">
                <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-800 px-3 py-2">
                  <span className="text-xs font-semibold text-slate-200">Solution · JavaScript</span>
                  <button
                    type="button"
                    onClick={runProblemTests}
                    disabled={running}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                  >
                    <PlayIcon className="h-3.5 w-3.5" />
                    {running ? "Running…" : "Run tests"}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCurrent({ code: problem.starter })}
                    className="rounded-lg border border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-900"
                  >
                    Reset
                  </button>
                  <span className="ml-auto hidden text-[11px] text-slate-500 md:block">
                    {problem.tests?.length
                      ? "Real tests run in a sandboxed browser worker"
                      : "No built-in tests yet — use the examples to dry-run"}
                  </span>
                </div>
                <div className="min-h-0 flex-1">
                  <Editor
                    height="100%"
                    language="javascript"
                    theme="vs-dark"
                    value={code}
                    onChange={handleCodeChange}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineHeight: 21,
                      padding: { top: 14 },
                      scrollBeyondLastLine: false,
                      wordWrap: "on",
                      automaticLayout: true,
                    }}
                  />
                </div>
                {testRun && (
                  <div className="max-h-44 shrink-0 overflow-y-auto border-t border-slate-800 bg-slate-950 px-4 py-3 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        {testRun.error && <p className="text-red-300">{testRun.error}</p>}
                        {testRun.results && (
                          <p className="font-semibold text-slate-100">
                            {testRun.results.filter((result) => result.passed).length}/{testRun.results.length} tests passed
                            {testRun.results.every((result) => result.passed) ? " · marked Completed" : ""}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setTestRun(null)}
                        className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-white"
                        aria-label="Close test results"
                      >
                        <XMarkIcon className="h-4 w-4" />
                      </button>
                    </div>
                    {testRun.results?.map((result, index) => (
                      <p key={index} className={`mt-1 font-mono text-xs ${result.passed ? "text-emerald-300" : "text-red-300"}`}>
                        {result.passed ? "✓" : "✗"} {problem.functionName}({result.args.map(formatValue).join(", ")}) → {formatValue(result.actual)}
                        {!result.passed && ` (expected ${formatValue(result.expected)})`}
                        {result.error && ` — ${result.error}`}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}

            {centerTab === "visualize" && (
              <Visualizer
                key={problem.id}
                problem={problem}
                value={record.visualizer}
                onChange={(visualizer) => updateCurrent({ visualizer })}
              />
            )}

            {centerTab === "sketch" && (
              <Sketchpad
                key={problem.id}
                strokes={record.board || []}
                onChange={handleBoardChange}
                onActivity={() => emitActivity("drawing")}
                problemTitle={problem.title}
              />
            )}
          </div>
        </section>

        <aside
          className={`${rightVisible ? "flex" : "hidden"} min-h-0 flex-col border-l border-slate-800 bg-[#0d1117] lg:flex`}
        >
          <div className="hidden shrink-0 gap-1 border-b border-slate-800 p-2 lg:flex">
            <TabButton active={rightTab === "coach"} onClick={() => setRightTab("coach")}>Coach</TabButton>
            <TabButton active={rightTab === "room"} onClick={() => setRightTab("room")}>
              {joinedRoom ? `Room ${joinedRoom}` : "Room"}
            </TabButton>
            <TabButton active={rightTab === "progress"} onClick={() => setRightTab("progress")}>Progress</TabButton>
          </div>
          <div className="min-h-0 flex-1">
            {rightTab === "coach" && (
              <AiCoach
                key={problem.id}
                problem={problem}
                code={code}
                getBoardSummary={() =>
                  `Problem: ${problem.title}. Data structure: ${problem.dataStructure}. Sketch strokes: ${(record.board || []).length}. Visualizer input: ${JSON.stringify(record.visualizer || {})}. Note: ${(record.notes || "").slice(0, 500)}`
                }
              />
            )}
            {rightTab === "room" && (
              <RoomPanel
                problem={problem}
                roomCode={roomCode}
                setRoomCode={setRoomCode}
                joinedRoom={joinedRoom}
                presence={presence}
                chat={chat}
                notice={roomNotice}
                sharedCode={sharedCode}
                typingUsers={typingUsers}
                onTyping={handleTyping}
                onCreateRoom={() => joinRoom(makeRoomCode())}
                onJoinRoom={joinRoom}
                onLeaveRoom={leaveRoom}
                onShareCode={() => {
                  socket.emit("workspace-code-share", { roomId: joinedRoom, code, username });
                  setRoomNotice("Your current code was shared with the room.");
                }}
                onLoadSharedCode={() => {
                  if (!sharedCode) return;
                  updateCurrent({ code: sharedCode.code });
                  setSharedCode(null);
                  setCenterTab("code");
                  setMobileTab("code");
                }}
                onSendChat={(message) => {
                  handleTyping(false);
                  socket.emit("chat-message", {
                    roomId: joinedRoom,
                    username,
                    message,
                    timestamp: new Date().toISOString(),
                  });
                }}
              />
            )}
            {rightTab === "progress" && (
              <ProgressPanel
                user={user}
                setUser={setUser}
                problems={listProblems}
                state={state}
                setState={(updater) => {
                  setState((local) => {
                    const next = typeof updater === "function" ? updater(local) : updater;
                    stateRef.current = next;
                    savePracticeState(next);
                    return next;
                  });
                }}
              />
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
