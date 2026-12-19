const mongoose = require("mongoose");

// One record per user per practice problem. The client is local-first and
// syncs these records when the user is logged in.
const practiceProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
      index: true,
    },
    problemId: { type: String, required: true, maxlength: 100 },
    status: {
      type: String,
      enum: ["todo", "attempted", "solved"],
      default: "todo",
    },
    bookmarked: { type: Boolean, default: false },
    notes: { type: String, default: "", maxlength: 10000 },
    code: { type: String, default: null, maxlength: 50000 },
    // Excalidraw element list for this problem's whiteboard.
    board: { type: mongoose.Schema.Types.Mixed, default: null },
    hintsRevealed: { type: Number, default: 0, min: 0, max: 20 },
  },
  { timestamps: true }
);

practiceProgressSchema.index({ user: 1, problemId: 1 }, { unique: true });

module.exports = mongoose.model("PracticeProgress", practiceProgressSchema);
