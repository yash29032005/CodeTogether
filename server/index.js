const dotenv = require("dotenv");
const express = require("express");
dotenv.config();

const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const cookieParser = require("cookie-parser");
const connectToDB = require("./Startup/db");
const Messages = require("./Model/message.model");
const allRoute = require("./Route/allRoute");
const { sessionStoreStatus } = require("./utils/sessionStore");

const app = express();
app.set("trust proxy", 1);
connectToDB();

function allowedOrigins() {
  const configured = String(process.env.WEB_URLS || process.env.WEB_URL || "")
    .split(",")
    .map((value) => value.trim().replace(/\/$/, ""))
    .filter(Boolean);
  const local = ["http://localhost:5173", "http://127.0.0.1:5173"];
  return [...new Set([...configured, ...(process.env.NODE_ENV === "production" ? [] : local)])];
}

function corsOrigin(origin, callback) {
  // Same-origin requests, health checks, and server-to-server calls have no
  // Origin header. Browser requests must match the deployed client exactly
  // because session cookies are credentialed.
  if (!origin || allowedOrigins().includes(origin.replace(/\/$/, ""))) {
    return callback(null, true);
  }
  return callback(new Error("Origin is not allowed by CORS."));
}

const corsOptions = {
  origin: corsOrigin,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  credentials: true,
};

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(cors(corsOptions));
app.get("/api/health", (req, res) => {
  res.json({ ok: true, database: connectToDB.dbStatus(), session: sessionStoreStatus() });
});
app.use("/api", allRoute);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: corsOrigin,
    methods: ["GET", "POST"],
    credentials: true,
  },
  maxHttpBufferSize: 1024 * 1024,
});

// roomId -> { users: Set, files: [], board: [], problemId: string|null }
const rooms = {};

function cleanRoomId(value) {
  return String(value || "").trim().toUpperCase().slice(0, 40);
}

function cleanUsername(value) {
  return String(value || "").trim().slice(0, 60);
}

function ensureRoom(roomId) {
  if (!rooms[roomId]) {
    rooms[roomId] = { users: new Set(), files: [], board: [], problemId: null, code: null, codeProblemId: null };
  }
  return rooms[roomId];
}

function leaveCurrentRoom(socket) {
  const { roomId, username } = socket;
  if (!roomId || !rooms[roomId]) return;
  rooms[roomId].users.delete(username);
  io.to(roomId).emit("room-users", Array.from(rooms[roomId].users));
  socket.leave(roomId);
  if (rooms[roomId].users.size === 0) {
    delete rooms[roomId];
    Messages.deleteMany({ roomId }).catch((error) =>
      console.error("Room chat cleanup error:", error.message)
    );
  }
  socket.roomId = null;
}

io.on("connection", (socket) => {
  socket.on("join-room", async (payload = {}) => {
    const roomId = cleanRoomId(payload.roomId);
    const username = cleanUsername(payload.username);
    if (!roomId || !username) return;
    if (socket.roomId && socket.roomId !== roomId) leaveCurrentRoom(socket);

    socket.join(roomId);
    socket.username = username;
    socket.roomId = roomId;
    const room = ensureRoom(roomId);
    room.users.add(username);
    io.to(roomId).emit("room-users", Array.from(room.users));
    socket.emit("file-update", { files: room.files });

    try {
      const history = await Messages.find({ roomId }).sort({ timestamp: 1 }).limit(200);
      socket.emit("chat-history", history);
    } catch (error) {
      console.error("Room chat history error:", error.message);
    }
  });

  socket.on("chat-message", async (payload = {}) => {
    const roomId = cleanRoomId(payload.roomId || socket.roomId);
    const username = cleanUsername(payload.username || socket.username);
    const message = String(payload.message || "").trim().slice(0, 2000);
    if (!roomId || !username || !message || !rooms[roomId]) return;

    const timestamp = payload.timestamp ? new Date(payload.timestamp) : new Date();
    // Deliver immediately; persistence should not make live chat feel broken
    // if MongoDB is briefly slow.
    io.to(roomId).emit("chat-update", {
      _id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      roomId,
      username,
      message,
      timestamp,
    });
    Messages.create({ roomId, username, message, timestamp }).catch((error) =>
      console.error("Chat message save error:", error.message)
    );
  });

  // Legacy collaborative-file events are kept for compatibility, although the
  // product now has one unified DSA workspace flow.
  socket.on("file-update", ({ roomId, files, username } = {}) => {
    const cleanId = cleanRoomId(roomId);
    if (!rooms[cleanId] || !Array.isArray(files) || files.length > 100) return;
    rooms[cleanId].files = files;
    socket.to(cleanId).emit("file-update", { files, username: cleanUsername(username) });
  });

  socket.on("file-content-update", ({ roomId, fileName, content, username, position } = {}) => {
    const cleanId = cleanRoomId(roomId);
    if (!rooms[cleanId] || typeof content !== "string" || content.length > 200000) return;
    rooms[cleanId].files = rooms[cleanId].files.map((file) =>
      file.name === fileName ? { ...file, content, saved: false } : file
    );
    socket.to(cleanId).emit("file-content-update", {
      fileName,
      content,
      username: cleanUsername(username),
      position,
    });
  });

  async function joinWorkspace(payload = {}) {
    const roomId = cleanRoomId(payload.roomId);
    const username = cleanUsername(payload.username);
    const problemId = String(payload.problemId || "").slice(0, 100);
    if (!roomId || !username) return;
    if (socket.roomId && socket.roomId !== roomId) leaveCurrentRoom(socket);

    socket.join(roomId);
    socket.username = username;
    socket.roomId = roomId;
    const room = ensureRoom(roomId);
    room.users.add(username);
    if (!room.problemId && problemId) room.problemId = problemId;

    io.to(roomId).emit("room-users", Array.from(room.users));
    const state = { board: room.board || [], problemId: room.problemId, code: room.code, codeProblemId: room.codeProblemId };
    socket.emit("workspace-state", state);
    socket.emit("practice-state", state);
    const context = { problemId: problemId || room.problemId, username };
    socket.to(roomId).emit("workspace-context-update", context);
    socket.to(roomId).emit("practice-context-update", context);

    try {
      const history = await Messages.find({ roomId }).sort({ timestamp: 1 }).limit(200);
      socket.emit("chat-history", history);
    } catch (error) {
      console.error("Workspace chat history error:", error.message);
    }
  }

  function boardUpdate(payload = {}) {
    const roomId = cleanRoomId(payload.roomId || socket.roomId);
    const elements = payload.elements || payload.board;
    if (!rooms[roomId] || !Array.isArray(elements) || elements.length > 500) return;
    if (JSON.stringify(elements).length > 750 * 1024) return;
    rooms[roomId].board = elements;
    if (payload.problemId) rooms[roomId].problemId = String(payload.problemId).slice(0, 100);
    const update = {
      elements,
      board: elements,
      problemId: rooms[roomId].problemId,
      username: cleanUsername(payload.username || socket.username),
    };
    socket.to(roomId).emit("workspace-board-update", update);
    socket.to(roomId).emit("practice-board-update", update);
  }

  function contextUpdate(payload = {}) {
    const roomId = cleanRoomId(payload.roomId || socket.roomId);
    if (!rooms[roomId]) return;
    rooms[roomId].problemId = String(payload.problemId || "").slice(0, 100);
    const update = {
      problemId: rooms[roomId].problemId,
      username: cleanUsername(payload.username || socket.username),
    };
    socket.to(roomId).emit("workspace-context-update", update);
    socket.to(roomId).emit("practice-context-update", update);
  }

  function codeShare(payload = {}) {
    const roomId = cleanRoomId(payload.roomId || socket.roomId);
    if (!rooms[roomId] || typeof payload.code !== "string") return;
    const update = {
      code: payload.code.slice(0, 50000),
      username: cleanUsername(payload.username || socket.username),
    };
    socket.to(roomId).emit("workspace-code-share", update);
    socket.to(roomId).emit("practice-code-share", update);
  }

  function codeUpdate(payload = {}) {
    const roomId = cleanRoomId(payload.roomId || socket.roomId);
    if (!rooms[roomId] || typeof payload.code !== "string") return;
    const problemId = String(payload.problemId || "").slice(0, 100);
    rooms[roomId].code = payload.code.slice(0, 50000);
    rooms[roomId].codeProblemId = problemId;
    if (problemId) rooms[roomId].problemId = problemId;
    socket.to(roomId).emit("workspace-code-update", {
      code: rooms[roomId].code,
      problemId,
      username: cleanUsername(payload.username || socket.username),
    });
  }

  function activityUpdate(payload = {}) {
    const roomId = cleanRoomId(payload.roomId || socket.roomId);
    if (!rooms[roomId]) return;
    const kind = ["editing", "drawing"].includes(payload.kind) ? payload.kind : null;
    if (!kind) return;
    socket.to(roomId).emit("workspace-activity", {
      kind,
      problemId: String(payload.problemId || "").slice(0, 100),
      username: cleanUsername(payload.username || socket.username),
    });
  }

  function chatTyping(payload = {}) {
    const roomId = cleanRoomId(payload.roomId || socket.roomId);
    if (!rooms[roomId]) return;
    socket.to(roomId).emit("chat-typing", {
      username: cleanUsername(payload.username || socket.username),
      typing: Boolean(payload.typing),
    });
  }

  socket.on("workspace-join", joinWorkspace);
  socket.on("practice-join", joinWorkspace);
  socket.on("workspace-board-update", boardUpdate);
  socket.on("practice-board-update", boardUpdate);
  socket.on("workspace-context-update", contextUpdate);
  socket.on("practice-context-update", contextUpdate);
  socket.on("workspace-code-share", codeShare);
  socket.on("practice-code-share", codeShare);
  socket.on("workspace-code-update", codeUpdate);
  socket.on("workspace-activity", activityUpdate);
  socket.on("chat-typing", chatTyping);

  socket.on("leave-room", () => leaveCurrentRoom(socket));
  socket.on("disconnect", () => leaveCurrentRoom(socket));
});

const PORT = process.env.PORT || 9000;
server.listen(PORT, () => {
  console.log(`Server connected to ${PORT}`);
});
