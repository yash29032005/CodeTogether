import React, { useEffect, useRef, useState } from "react";
import {
  ClipboardDocumentIcon,
  PaperAirplaneIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";

export default function RoomPanel({
  problem,
  roomCode,
  setRoomCode,
  joinedRoom,
  presence,
  chat,
  notice,
  sharedCode,
  typingUsers = [],
  onTyping,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onShareCode,
  onLoadSharedCode,
  onSendChat,
}) {
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [chat]);

  const copyInvite = async () => {
    const url = `${window.location.origin}/editor?problem=${problem.id}&room=${joinedRoom}`;
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  if (!joinedRoom) {
    return (
      <div className="h-full overflow-y-auto p-4">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/10 text-emerald-300">
          <UserGroupIcon className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-sm font-semibold text-white">Study room</h2>
        <p className="mt-1 text-sm leading-6 text-slate-400">
          Create a room to share this problem, sketchpad, chat, and code with a friend.
        </p>

        <button
          type="button"
          onClick={onCreateRoom}
          className="mt-5 w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
        >
          Create room
        </button>

        <div className="my-4 flex items-center gap-3 text-xs text-slate-500">
          <span className="h-px flex-1 bg-slate-800" /> or join with a code
          <span className="h-px flex-1 bg-slate-800" />
        </div>

        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            onJoinRoom(roomCode);
          }}
        >
          <input
            value={roomCode}
            onChange={(event) => setRoomCode(event.target.value.toUpperCase())}
            placeholder="ROOM CODE"
            maxLength={12}
            className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm uppercase tracking-widest text-white placeholder:text-slate-600 outline-none focus:border-emerald-600"
          />
          <button
            type="submit"
            className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Join
          </button>
        </form>

        {notice && (
          <p className="mt-4 rounded-lg border border-amber-900 bg-amber-950/40 px-3 py-2.5 text-sm text-amber-100">
            {notice}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-slate-800 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500">Room</p>
            <p className="truncate text-sm font-bold tracking-[0.18em] text-white">{joinedRoom}</p>
          </div>
          <button
            type="button"
            onClick={copyInvite}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-900"
          >
            <ClipboardDocumentIcon className="h-3.5 w-3.5" />
            {copied ? "Copied" : "Invite"}
          </button>
          <button
            type="button"
            onClick={onLeaveRoom}
            className="rounded-lg border border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-red-900 hover:text-red-200"
          >
            Leave
          </button>
        </div>
        <p className="mt-2 truncate text-xs text-slate-400">
          Online: {presence.length ? presence.join(", ") : "Connecting…"}
        </p>
        <button
          type="button"
          onClick={onShareCode}
          className="mt-3 w-full rounded-lg border border-emerald-900 bg-emerald-950/40 px-3 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-950"
        >
          Share my current code
        </button>
      </div>

      {sharedCode && (
        <div className="border-b border-slate-800 bg-emerald-950/30 px-3 py-2.5 text-sm text-emerald-100">
          {sharedCode.from} shared code.{" "}
          <button type="button" onClick={onLoadSharedCode} className="font-semibold underline">
            Load it
          </button>
        </div>
      )}
      {notice && (
        <p className="border-b border-slate-800 bg-amber-950/30 px-3 py-2.5 text-xs leading-5 text-amber-100">
          {notice}
        </p>
      )}

      <div ref={scrollRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {chat.map((item, index) => (
          <div key={item._id || index} className="rounded-lg bg-slate-900 px-3 py-2">
            <p className="text-[11px] font-semibold text-emerald-300">{item.username}</p>
            <p className="mt-0.5 whitespace-pre-wrap text-sm leading-5 text-slate-200">{item.message}</p>
          </div>
        ))}
        {!chat.length && (
          <p className="py-8 text-center text-sm text-slate-500">No messages yet.</p>
        )}
      </div>

      {typingUsers.length > 0 && (
        <p className="border-t border-slate-800 px-3 pt-2 text-xs italic text-slate-400">
          {typingUsers.join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing…
        </p>
      )}
      <form
        className="flex gap-2 border-t border-slate-800 p-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!message.trim()) return;
          onSendChat(message.trim());
          setMessage("");
        }}
      >
        <input
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            onTyping?.(event.target.value.length > 0);
          }}
          onBlur={() => onTyping?.(false)}
          placeholder="Message the room"
          maxLength={2000}
          className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-600"
        />
        <button
          type="submit"
          disabled={!message.trim()}
          className="grid w-10 place-items-center rounded-lg bg-emerald-600 text-white transition hover:bg-emerald-500 disabled:opacity-50"
          aria-label="Send message"
        >
          <PaperAirplaneIcon className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
