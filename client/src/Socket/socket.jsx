import { io } from "socket.io-client";
import { apiBase } from "../Utils/api";

// When VITE_API_URL is unset, connect to the same origin instead of the
// literal string "undefined".
const socket = io(apiBase() || undefined, {
  autoConnect: true,
  withCredentials: true,
  transports: ["websocket", "polling"],
});

export default socket;
