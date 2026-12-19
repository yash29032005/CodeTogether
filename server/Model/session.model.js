const mongoose = require("mongoose");

// Durable fallback for sessions when REDIS_URL is not configured yet.
// When Redis is available it is the primary session store; MongoDB remains
// the durable home for accounts, progress, notes, code, and boards.
const sessionSchema = new mongoose.Schema(
  {
    sessionHash: { type: String, required: true, unique: true, index: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
      index: true,
    },
    userAgent: { type: String, default: "", maxlength: 300 },
    lastSeenAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Sessions", sessionSchema);
