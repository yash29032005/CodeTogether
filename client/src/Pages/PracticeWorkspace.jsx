import React, {
  Suspense,
  lazy,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { getProblem } from "../data/problems";
import {
  fetchServerProgress,
  getRecord,
  loadPracticeState,
  mergeServerProgress,
  pushServerProgress,
  savePracticeState,
} from "../Utils/practiceStorage";
import { runTests } from "../Utils/runTests";
import AiCoach from "../Components/Practice/AiCoach";
import { UserContext } from "../Context/UserContext";
import socket from "../Socket/socket";

// Excalidraw is heavy; only load it when a workspace opens.
const Whiteboard = lazy(() => import("../Components/Practice/Whiteboard"));

const makeRoomCode = () =>
  Array.from({ length: 6 }, () =>
    "ABCDEFGHJKMNPQRSTUVWXYZ23456789".charAt(Math.floor(Math.random() * 31))
  ).join("");

function Workspace({ problem }) {
  const { user } = useContext(UserContext);
  const [searchParams] = useSearchParams();
  const [state, setState] = useState(loadPracticeState);
  const record = useMemo(
    () => getRecord(state, problem.id),
    [state, problem.id]
  );
  const [code, setCode] = useState(() => record.code ?? problem.starter);
  const [notes, setNotes] = useState(record.notes);
  const [tab, setTab] = useState("problem");
  const [testRun, setTestRun] = useState(null);
  const [running, setRunning] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [remoteBoard, setRemoteBoard] = useState(null);
  const boardRef = useRef(null);
  const pushTimer = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  // --- collaboration room state ---
  const [roomCode, setRoomCode] = useState(
    (searchParams.get("room") || "").toUpperCase()
  );
  const [joinedRoom, setJoinedRoom] = useState(null);
  const [presence, setPresence] = useState([]);
  const [chat, setChat] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [sharedCode, setSharedCode] = useState(null);
  const [roomNotice, setRoomNotice] = useState("");
  const username =
    user?.name ||
    localStorage.getItem("codetogether-guest-name") ||
    (() => {
      const name = `Guest-${Math.floor(1000 + Math.random() * 9000)}`;
      localStorage.setItem("codetogether-guest-name", name);
      return name;
    })();

  const updateRecord = useCallback(
    (patch, { push = true } = {}) => {
      const nextRecord = {
        ...getRecord(stateRef.current, problem.id),
        ...patch,
        updatedAt: Date.now(),
      };
      const nextState = { ...stateRef.current, [problem.id]: nextRecord };
      stateRef.current = nextState;
      setState(nextState);
      savePracticeState(nextState);
      setSavedAt(new Date());
      if (push) {
        clearTimeout(pushTimer.current);
        pushTimer.current = setTimeout(() => {
          pushServerProgress(problem.id, nextRecord);
        }, 1200);
      }
      return nextRecord;
    },
    [problem.id]
  );

  // Pull server progress once; apply it only if it is newer than local.
  useEffect(() => {
    let cancelled = false;
    fetchServerProgress().then((records) => {
      if (cancelled || !records) return;
      const merged = mergeServerProgress(stateRef.current, records);
      if (merged !== stateRef.current) {
        stateRef.current = merged;
        setState(merged);
        savePracticeState(merged);
        const mergedRecord = getRecord(merged, problem.id);
        setCode(mergedRecord.code ?? problem.starter);
        setNotes(mergedRecord.notes);
        if (mergedRecord.board) {
          setRemoteBoard({ elements: mergedRecord.board, nonce: Date.now() });
        }
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem.id]);

  // --- room socket wiring ---
  useEffect(() => {
    if (!joinedRoom) return undefined;
    const onUsers = (users) => setPresence(users);
    const onHistory = (history) => setChat(history);
    const onChat = (message) =>
      setChat((prev) => [...prev.slice(-99), message]);
    const onBoard = ({ elements, username: from }) => {
      if (from === username) return;
      setRemoteBoard({ elements, nonce: Date.now() });
      updateRecord({ board: elements }, { push: false });
    };
    const onContext = ({ problemId, username: from }) => {
      if (from !== username && problemId !== problem.id) {
        setRoomNotice(
          `${from} is looking at a different problem (${problemId}). Open it from the roadmap to sync up.`
        );
      }
    };
    const onSharedCode = ({ code: incoming, username: from }) => {
      if (from !== username) setSharedCode({ code: incoming, from });
    };
    const onState = ({ board, problemId }) => {
      if (board?.length) {
        setRemoteBoard({ elements: board, nonce: Date.now() });
        updateRecord({ board }, { push: false });
      }
      if (problemId && problemId !== problem.id) {
        setRoomNotice(
          `This room is currently on "${problemId}". Your board now shows the shared sketch.`
        );
      }
    };

    socket.on("room-users", onUsers);
    socket.on("chat-history", onHistory);
    socket.on("chat-update", onChat);
    socket.on("practice-board-update", onBoard);
    socket.on("practice-context-update", onContext);
    socket.on("practice-code-share", onSharedCode);
    socket.on("practice-state", onState);
    socket.emit("practice-join", {
      roomId: joinedRoom,
      username,
      problemId: problem.id,
    });

    return () => {
      socket.off("room-users", onUsers);
      socket.off("chat-history", onHistory);
      socket.off("chat-update", onChat);
      socket.off("practice-board-update", onBoard);
      socket.off("practice-context-update", onContext);
      socket.off("practice-code-share", onSharedCode);
      socket.off("practice-state", onState);
      socket.emit("leave-room");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joinedRoom]);

  const joinRoom = (codeToJoin) => {
    const cleaned = (codeToJoin || "").trim().toUpperCase();
    if (!cleaned) return;
    if (!import.meta.env.VITE_API_URL) {
      setRoomNotice(
        "Rooms need the server: set VITE_API_URL in client/.env and restart the client."
      );
      return;
    }
    setRoomCode(cleaned);
    setJoinedRoom(cleaned);
    setRoomNotice("");
  };

  const handleBoardChange = useCallback(
    (elements) => {
      updateRecord({ board: elements });
      if (joinedRoom) {
        socket.emit("practice-board-update", {
          roomId: joinedRoom,
          problemId: problem.id,
          elements,
          username,
        });
      }
    },
    [joinedRoom, problem.id, updateRecord, username]
  );

  const handleRunTests = async () => {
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
      updateRecord({
        code,
        status: allPassed
          ? "solved"
          : record.status === "solved"
            ? "solved"
            : "attempted",
      });
    }
  };

  const formatValue = (value) => JSON.stringify(value);

  return (
    <div className="flex min-h-screen flex-col bg-black text-white lg:h-screen">
      <header className="flex flex-wrap items-center gap-3 border-b border-gray-800 px-4 py-3">
        <Link to="/practice" className="text-sm text-gray-300 hover:text-green-300">
          ← Roadmap
        </Link>
        <h1 className="text-lg font-bold">{problem.title}</h1>
        <span className="rounded-full border border-gray-700 px-2 py-0.5 text-xs text-gray-300">
          {problem.pattern}
        </span>
        <span className="rounded-full border border-gray-700 px-2 py-0.5 text-xs text-gray-300">
          {problem.difficulty}
        </span>
        <button
          onClick={() => updateRecord({ bookmarked: !record.bookmarked })}
          className={record.bookmarked ? "text-yellow-300" : "text-gray-500"}
          title="Bookmark"
        >
          ★
        </button>
        <select
          value={record.status}
          onChange={(event) => updateRecord({ status: event.target.value })}
          className="rounded-lg border border-gray-800 bg-gray-900 px-2 py-1 text-sm"
        >
          <option value="todo">Todo</option>
          <option value="attempted">Attempted</option>
          <option value="solved">Solved</option>
        </select>
        <span className="ml-auto text-xs text-gray-500">
          {savedAt
            ? `Saved ${savedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`
            : "Auto-save on"}
        </span>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[400px_1fr]">
        {/* Left column: problem / coach / room */}
        <section className="flex min-h-[480px] flex-col border-r border-gray-800 lg:min-h-0">
          <div className="flex gap-1 border-b border-gray-800 p-2">
            {[
              ["problem", "Problem"],
              ["coach", "AI Coach"],
              ["room", joinedRoom ? `Room ${joinedRoom}` : "Room"],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`rounded-lg px-3 py-1.5 text-sm transition ${
                  tab === id
                    ? "bg-purple-950 text-white"
                    : "text-gray-400 hover:bg-gray-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "problem" && (
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <p className="leading-relaxed text-gray-200">
                {problem.statement}
              </p>
              {problem.examples.map((example, index) => (
                <div
                  key={index}
                  className="mt-3 rounded-xl bg-gray-900 p-3 font-mono text-sm"
                >
                  <p>
                    <span className="text-gray-500">Input: </span>
                    {example.input}
                  </p>
                  <p>
                    <span className="text-gray-500">Output: </span>
                    {example.output}
                  </p>
                </div>
              ))}
              <p className="mt-3 text-sm text-gray-400">
                Target: {problem.targetComplexity}
              </p>

              <div className="mt-5">
                <h2 className="font-semibold">Hints</h2>
                {problem.hints
                  .slice(0, record.hintsRevealed)
                  .map((hint, index) => (
                    <p
                      key={index}
                      className="mt-2 rounded-xl border border-purple-900 bg-purple-950/30 p-3 text-sm text-purple-100"
                    >
                      {index + 1}. {hint}
                    </p>
                  ))}
                {record.hintsRevealed < problem.hints.length && (
                  <button
                    onClick={() =>
                      updateRecord({
                        hintsRevealed: record.hintsRevealed + 1,
                      })
                    }
                    className="mt-2 rounded-lg border border-gray-700 px-3 py-1.5 text-sm transition hover:bg-green-900"
                  >
                    Reveal hint {record.hintsRevealed + 1} of{" "}
                    {problem.hints.length}
                  </button>
                )}
              </div>

              <div className="mt-5">
                <h2 className="font-semibold">Notes</h2>
                <textarea
                  value={notes}
                  onChange={(event) => {
                    setNotes(event.target.value);
                    updateRecord({ notes: event.target.value });
                  }}
                  placeholder="Pattern notes, mistakes to avoid, links…"
                  className="mt-2 h-28 w-full rounded-xl bg-gray-900 p-3 text-sm outline-none ring-purple-800 focus:ring-2"
                />
              </div>
            </div>
          )}

          {tab === "coach" && (
            <div className="min-h-0 flex-1">
              <AiCoach
                problem={problem}
                code={code}
                getBoardSummary={() => boardRef.current?.summarize() || ""}
              />
            </div>
          )}

          {tab === "room" && (
            <div className="flex min-h-0 flex-1 flex-col p-4">
              {!joinedRoom ? (
                <div>
                  <p className="text-sm text-gray-300">
                    Create a room and share the code, or join a friend's room
                    to share the whiteboard, chat, and code.
                  </p>
                  <button
                    onClick={() => joinRoom(makeRoomCode())}
                    className="mt-3 w-full rounded-xl bg-gradient-to-r from-purple-900 to-green-800 px-4 py-2 font-medium transition hover:opacity-90"
                  >
                    Create room
                  </button>
                  <div className="mt-3 flex gap-2">
                    <input
                      value={roomCode}
                      onChange={(event) =>
                        setRoomCode(event.target.value.toUpperCase())
                      }
                      placeholder="ROOM CODE"
                      maxLength={12}
                      className="min-w-0 flex-1 rounded-xl bg-gray-900 px-3 py-2 text-sm uppercase outline-none ring-purple-800 focus:ring-2"
                    />
                    <button
                      onClick={() => joinRoom(roomCode)}
                      className="rounded-xl border border-gray-700 px-4 py-2 text-sm transition hover:bg-green-900"
                    >
                      Join
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span>
                      Room <strong className="tracking-widest">{joinedRoom}</strong>
                    </span>
                    <button
                      onClick={() =>
                        navigator.clipboard?.writeText(
                          `${window.location.origin}/practice/${problem.id}?room=${joinedRoom}`
                        )
                      }
                      className="rounded-lg border border-gray-700 px-2 py-1 text-xs transition hover:bg-green-900"
                    >
                      Copy invite link
                    </button>
                    <button
                      onClick={() => {
                        socket.emit("practice-code-share", {
                          roomId: joinedRoom,
                          code,
                          username,
                        });
                        setRoomNotice("Your current code was shared to the room.");
                      }}
                      className="rounded-lg border border-gray-700 px-2 py-1 text-xs transition hover:bg-green-900"
                    >
                      Share my code
                    </button>
                    <button
                      onClick={() => setJoinedRoom(null)}
                      className="rounded-lg border border-gray-700 px-2 py-1 text-xs transition hover:bg-red-900"
                    >
                      Leave
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-gray-400">
                    Online: {presence.length ? presence.join(", ") : username}
                  </p>
                  {sharedCode && (
                    <div className="mt-3 rounded-xl border border-green-900 bg-green-950/30 p-3 text-sm">
                      {sharedCode.from} shared code.{" "}
                      <button
                        className="underline"
                        onClick={() => {
                          setCode(sharedCode.code);
                          updateRecord({ code: sharedCode.code });
                          setSharedCode(null);
                        }}
                      >
                        Load it into my editor
                      </button>
                    </div>
                  )}
                  <div className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto">
                    {chat.map((message, index) => (
                      <p key={index} className="text-sm">
                        <span className="font-semibold text-green-300">
                          {message.username}:{" "}
                        </span>
                        <span className="text-gray-200">{message.message}</span>
                      </p>
                    ))}
                    {chat.length === 0 && (
                      <p className="text-sm text-gray-500">
                        No messages yet — say hi.
                      </p>
                    )}
                  </div>
                  <form
                    className="mt-3 flex gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (!chatInput.trim()) return;
                      socket.emit("chat-message", {
                        roomId: joinedRoom,
                        username,
                        message: chatInput.trim(),
                        timestamp: new Date().toISOString(),
                      });
                      setChatInput("");
                    }}
                  >
                    <input
                      value={chatInput}
                      onChange={(event) => setChatInput(event.target.value)}
                      placeholder="Message the room…"
                      className="min-w-0 flex-1 rounded-xl bg-gray-900 px-3 py-2 text-sm outline-none ring-purple-800 focus:ring-2"
                    />
                    <button className="rounded-xl bg-gray-900 px-4 py-2 text-sm transition hover:bg-green-900">
                      Send
                    </button>
                  </form>
                </>
              )}
              {roomNotice && (
                <p className="mt-3 rounded-xl border border-yellow-900 bg-yellow-950/30 p-3 text-sm text-yellow-100">
                  {roomNotice}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Right column: editor + tests + whiteboard */}
        <section className="flex min-h-0 flex-col">
          <div className="flex flex-wrap items-center gap-2 border-b border-gray-800 px-3 py-2">
            <span className="text-sm font-semibold">Solution (JavaScript)</span>
            <button
              onClick={handleRunTests}
              disabled={running}
              className="rounded-lg bg-gradient-to-r from-purple-900 to-green-800 px-3 py-1.5 text-sm font-medium transition hover:opacity-90 disabled:opacity-50"
            >
              {running ? "Running…" : "Run tests"}
            </button>
            <button
              onClick={() => {
                setCode(problem.starter);
                updateRecord({ code: problem.starter });
              }}
              className="rounded-lg border border-gray-700 px-3 py-1.5 text-sm transition hover:bg-gray-900"
            >
              Reset code
            </button>
            <span className="text-xs text-gray-500">
              Tests run for real in an in-browser worker (3s limit).
            </span>
          </div>

          <div className="h-64 shrink-0 lg:h-[38%]">
            <Editor
              height="100%"
              language="javascript"
              theme="vs-dark"
              value={code}
              onChange={(value) => {
                const next = value ?? "";
                setCode(next);
                updateRecord({ code: next });
              }}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                scrollBeyondLastLine: false,
              }}
            />
          </div>

          {testRun && (
            <div className="max-h-44 shrink-0 overflow-y-auto border-t border-gray-800 bg-gray-950 px-4 py-3 text-sm">
              {testRun.error && <p className="text-red-300">{testRun.error}</p>}
              {testRun.results && (
                <>
                  <p className="font-semibold">
                    {testRun.results.filter((r) => r.passed).length}/
                    {testRun.results.length} tests passed
                    {testRun.results.every((r) => r.passed)
                      ? " — marked as solved"
                      : ""}
                  </p>
                  {testRun.results.map((result, index) => (
                    <p
                      key={index}
                      className={
                        result.passed ? "text-green-300" : "text-red-300"
                      }
                    >
                      {result.passed ? "✓" : "✗"} {problem.functionName}(
                      {result.args.map(formatValue).join(", ")}) →{" "}
                      {formatValue(result.actual)}
                      {!result.passed &&
                        ` (expected ${formatValue(result.expected)})`}
                      {result.error && ` — ${result.error}`}
                    </p>
                  ))}
                </>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t border-gray-800 px-3 py-2">
            <span className="text-sm font-semibold">Whiteboard</span>
            <button
              onClick={() => boardRef.current?.addTemplate()}
              className="rounded-lg border border-gray-700 px-3 py-1 text-xs transition hover:bg-green-900"
            >
              Planning template
            </button>
            <button
              onClick={() => boardRef.current?.exportPng(problem.id)}
              className="rounded-lg border border-gray-700 px-3 py-1 text-xs transition hover:bg-green-900"
            >
              Export PNG
            </button>
            <button
              onClick={() => boardRef.current?.clear()}
              className="rounded-lg border border-gray-700 px-3 py-1 text-xs transition hover:bg-red-900"
            >
              Clear
            </button>
            <span className="text-xs text-gray-500">
              Auto-saves per problem{joinedRoom ? " and syncs to your room" : ""}.
            </span>
          </div>
          <div className="h-[420px] shrink-0 lg:h-auto lg:min-h-0 lg:flex-1">
            <Suspense
              fallback={
                <p className="p-4 text-sm text-gray-400">
                  Loading whiteboard…
                </p>
              }
            >
              <Whiteboard
                ref={boardRef}
                initialElements={record.board || []}
                onBoardChange={handleBoardChange}
                remoteBoard={remoteBoard}
              />
            </Suspense>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function PracticeWorkspace() {
  const { id } = useParams();
  const problem = getProblem(id);
  if (!problem) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-black text-white">
        <p>That problem does not exist yet.</p>
        <Link to="/practice" className="text-green-300 underline">
          Back to the roadmap
        </Link>
      </div>
    );
  }
  return <Workspace key={problem.id} problem={problem} />;
}
