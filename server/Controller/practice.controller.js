const PracticeProgress = require("../Model/practiceProgress.model");

const MAX_BOARD_BYTES = 500 * 1024;

const serialize = (record) => ({
  problemId: record.problemId,
  status: record.status,
  bookmarked: record.bookmarked,
  notes: record.notes,
  code: record.code,
  board: record.board,
  hintsRevealed: record.hintsRevealed,
  updatedAt: record.updatedAt,
});

exports.getProgress = async (req, res) => {
  try {
    const records = await PracticeProgress.find({ user: req.user._id });
    res.json({ progress: records.map(serialize) });
  } catch (error) {
    console.error("Get practice progress error:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.upsertProgress = async (req, res) => {
  try {
    const { problemId } = req.params;
    if (!/^[a-z0-9-]{1,100}$/.test(problemId)) {
      return res.status(400).json({ error: "Invalid problem id" });
    }

    const { status, bookmarked, notes, code, board, hintsRevealed } =
      req.body || {};

    if (board != null) {
      if (!Array.isArray(board) || board.length > 2000) {
        return res.status(400).json({ error: "Invalid whiteboard data" });
      }
      if (JSON.stringify(board).length > MAX_BOARD_BYTES) {
        return res
          .status(413)
          .json({ error: "Whiteboard is too large to sync" });
      }
    }

    const update = {};
    if (["todo", "attempted", "solved"].includes(status)) {
      update.status = status;
    }
    if (typeof bookmarked === "boolean") update.bookmarked = bookmarked;
    if (typeof notes === "string") update.notes = notes.slice(0, 10000);
    if (typeof code === "string" || code === null) {
      update.code = code === null ? null : code.slice(0, 50000);
    }
    if (board !== undefined) update.board = board;
    if (Number.isFinite(hintsRevealed)) {
      update.hintsRevealed = Math.max(0, Math.min(20, hintsRevealed));
    }

    const record = await PracticeProgress.findOneAndUpdate(
      { user: req.user._id, problemId },
      { $set: update, $setOnInsert: { user: req.user._id, problemId } },
      { new: true, upsert: true }
    );
    res.json({ progress: serialize(record) });
  } catch (error) {
    console.error("Upsert practice progress error:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
