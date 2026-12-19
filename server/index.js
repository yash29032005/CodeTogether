const dotenv = require("dotenv");
const express = require("express");
dotenv.config();
const app = express();
const connectToDB = require("./Startup/db");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const Messages = require("./Model/message.model");
const allRoute = require("./Route/allRoute");
const cookieParser = require("cookie-parser");

connectToDB();
// 1mb so whiteboard element lists can sync through the progress API.
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: `${process.env.WEB_URL}`,
    methods: ["GET", "POST", "PUT"],
  },
});
app.use(
  cors({
    origin: `${process.env.WEB_URL}`,
    methods: ["GET", "POST", "PUT"],
    credentials: true,
  })
);

app.use("/api", allRoute);

let rooms = {}; // roomId -> { users: Set, files: [], board: [], problemId: null }

io.on("connection", (socket) => {
  console.log(`⚡ New client connected: ${socket.id}`);

  // Join room
  socket.on("join-room", async ({ roomId, username }) => {
    socket.join(roomId);
    socket.username = username;
    socket.roomId = roomId;

    if (!rooms[roomId]) {
      rooms[roomId] = { users: new Set(), files: [], board: [], problemId: null };
    }

    rooms[roomId].users.add(username);

    // Send current room data (users + files)
    io.to(roomId).emit("room-users", Array.from(rooms[roomId].users));
    socket.emit("file-update", { files: rooms[roomId].files });

    // Send previous chat history
    const history = await Messages.find({ roomId }).sort({ timestamp: 1 });
    socket.emit("chat-history", history);

    console.log(`${username} joined room: ${roomId}`);
  });

  // Chat
  socket.on(
    "chat-message",
    async ({ roomId, username, message, timestamp }) => {
      const msgData = {
        roomId,
        username,
        message,
        timestamp: timestamp ? new Date(timestamp) : new Date(),
      };

      const savedMessage = await Messages.create(msgData);
      io.to(roomId).emit("chat-update", savedMessage);
    }
  );

  // File update (add / delete / rename etc.)
  socket.on("file-update", ({ roomId, files, username }) => {
    if (rooms[roomId]) {
      rooms[roomId].files = files;
      socket.to(roomId).emit("file-update", { files, username });
      console.log(`📂 File update in ${roomId} by ${username}`);
    }
  });

  // File content update (live typing)
  socket.on(
    "file-content-update",
    ({ roomId, fileName, content, username, position }) => {
      if (rooms[roomId]) {
        rooms[roomId].files = rooms[roomId].files.map((f) =>
          f.name === fileName ? { ...f, content, saved: false } : f
        );

        socket.to(roomId).emit("file-content-update", {
          fileName,
          content,
          username,
          position,
        });
      }
    }
  );


  // --- Practice rooms (CodeSketch port) ---
  // Same room registry/presence/chat as the editor, plus a shared
  // whiteboard and problem context. Existing file/chat events are untouched.

  socket.on("practice-join", async ({ roomId, username, problemId }) => {
    if (!roomId || !username) return;
    socket.join(roomId);
    socket.username = username;
    socket.roomId = roomId;

    if (!rooms[roomId]) {
      rooms[roomId] = { users: new Set(), files: [], board: [], problemId: null };
    }
    rooms[roomId].users.add(username);
    if (!rooms[roomId].problemId && problemId) {
      rooms[roomId].problemId = problemId;
    }

    io.to(roomId).emit("room-users", Array.from(rooms[roomId].users));
    socket.emit("practice-state", {
      board: rooms[roomId].board || [],
      problemId: rooms[roomId].problemId,
    });
    socket.to(roomId).emit("practice-context-update", {
      problemId: problemId || rooms[roomId].problemId,
      username,
    });

    try {
      const history = await Messages.find({ roomId }).sort({ timestamp: 1 });
      socket.emit("chat-history", history);
    } catch (error) {
      console.error("Practice chat history error:", error.message);
    }
    console.log(`${username} joined practice room: ${roomId}`);
  });

  socket.on("practice-board-update", ({ roomId, problemId, elements, username }) => {
    if (!rooms[roomId] || !Array.isArray(elements)) return;
    if (elements.length > 2000) return;
    if (JSON.stringify(elements).length > 750 * 1024) return;
    rooms[roomId].board = elements;
    if (problemId) rooms[roomId].problemId = problemId;
    socket.to(roomId).emit("practice-board-update", {
      elements,
      problemId,
      username,
    });
  });

  socket.on("practice-context-update", ({ roomId, problemId, username }) => {
    if (!rooms[roomId]) return;
    rooms[roomId].problemId = problemId;
    socket.to(roomId).emit("practice-context-update", { problemId, username });
  });

  // Code is shared explicitly (button click), never auto-synced, so a
  // collaborator cannot silently overwrite someone else's editor.
  socket.on("practice-code-share", ({ roomId, code, username }) => {
    if (!rooms[roomId] || typeof code !== "string") return;
    socket.to(roomId).emit("practice-code-share", {
      code: code.slice(0, 50000),
      username,
    });
  });

  // Leave room
  socket.on("leave-room", () => {
    const { roomId, username } = socket;
    if (roomId && rooms[roomId]) {
      rooms[roomId].users.delete(username);

      io.to(roomId).emit("room-users", Array.from(rooms[roomId].users));
      console.log(`${username} left room: ${roomId}`);

      socket.leave(roomId);

      if (rooms[roomId].users.size === 0) {
        delete rooms[roomId];
        Messages.deleteMany({ roomId }).then(() =>
          console.log(`🗑 Deleted messages for inactive room ${roomId}`)
        );
      }
      socket.roomId = null;
    }
  });

  // Disconnect
  socket.on("disconnect", () => {
    const { roomId, username } = socket;
    if (roomId && rooms[roomId]) {
      rooms[roomId].users.delete(username);
      io.to(roomId).emit("room-users", Array.from(rooms[roomId].users));
    }
    console.log(
      `❌ ${username || "Unknown"} disconnected from ${roomId || "N/A"}`
    );
  });
});

const PORT = process.env.PORT || 9000;
server.listen(PORT, () => {
  console.log(`Server connected to ${PORT}`);
});
