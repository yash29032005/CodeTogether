const mongoose = require("mongoose");

const STATUSES = [
  "todo",
  "attempted",
  "completed",
  "revision-1",
  "revision-2",
  "revision-3",
  "mastered",
  // Legacy value from the first Practice release; normalized on read/write.
  "solved",
];

// One durable record per user per problem. Redis keeps the login session
// alive; MongoDB keeps the learning memory (status, notes, code, sketch,
// visualizer input) so it is still there days later and on another device.
const practiceProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
      index: true,
    },
    problemId: { type: String, required: true, maxlength: 100 },
    status: { type: String, enum: STATUSES, default: "todo" },
    bookmarked: { type: Boolean, default: false },
    notes: { type: String, default: "", maxlength: 20000 },
    noteUpdatedAt: { type: Date, default: null },
    code: { type: String, default: null, maxlength: 50000 },
    // Custom CodeTogether sketchpad strokes (normalized coordinates).
    board: { type: mongoose.Schema.Types.Mixed, default: null },
    // Editable visualizer input, e.g. { values: "2, 7, 11, 15", target: 9 }.
    visualizer: { type: mongoose.Schema.Types.Mixed, default: null },
    hintsRevealed: { type: Number, default: 0, min: 0, max: 20 },
    completedSource: {
      type: String,
      enum: ["", "codetogether", "leetcode", "import"],
      default: "",
    },
    completedAt: { type: Date, default: null },
    leetcodeSlug: { type: String, default: "", maxlength: 120 },
  },
  { timestamps: true }
);

practiceProgressSchema.index({ user: 1, problemId: 1 }, { unique: true });

const PracticeProgress = mongoose.model("PracticeProgress", practiceProgressSchema);
PracticeProgress.STATUSES = STATUSES;

module.exports = PracticeProgress;
