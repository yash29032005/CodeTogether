const PracticeProgress = require("../Model/practiceProgress.model");
const { User, publicUser } = require("../Model/user.model");

const MAX_BOARD_BYTES = 500 * 1024;
const MAX_VISUALIZER_BYTES = 20 * 1024;
const STATUS_RANK = {
  todo: 0,
  attempted: 1,
  completed: 2,
  "revision-1": 3,
  "revision-2": 4,
  "revision-3": 5,
  mastered: 6,
};

// Keep this map in sync with client/src/data/problems.js.
const LEETCODE_SLUG_TO_PROBLEM = {
  "two-sum": "two-sum",
  "contains-duplicate": "contains-duplicate",
  "valid-anagram": "valid-anagram",
  "group-anagrams": "group-anagrams",
  "top-k-frequent-elements": "top-k-frequent",
  "valid-palindrome": "valid-palindrome",
  "two-sum-ii-input-array-is-sorted": "two-sum-sorted",
  "container-with-most-water": "container-most-water",
  "best-time-to-buy-and-sell-stock": "best-time-stock",
  "longest-substring-without-repeating-characters": "longest-substring",
  "longest-repeating-character-replacement": "character-replacement",
  "valid-parentheses": "valid-parentheses",
  "evaluate-reverse-polish-notation": "evaluate-rpn",
  "daily-temperatures": "daily-temperatures",
  "binary-search": "binary-search",
  "search-in-rotated-sorted-array": "search-rotated",
  "koko-eating-bananas": "koko-bananas",
  "reverse-linked-list": "reverse-linked-list",
  "merge-two-sorted-lists": "merge-two-lists",
  "linked-list-cycle": "linked-list-cycle",
  "maximum-depth-of-binary-tree": "max-depth-tree",
  "invert-binary-tree": "invert-tree",
  "validate-binary-search-tree": "validate-bst",
  "climbing-stairs": "climbing-stairs",
  "coin-change": "coin-change",
};

const PROBLEM_TO_LEETCODE_SLUG = Object.fromEntries(
  Object.entries(LEETCODE_SLUG_TO_PROBLEM).map(([slug, problemId]) => [problemId, slug])
);

function normalizeStatus(status) {
  if (status === "solved") return "completed";
  return Object.prototype.hasOwnProperty.call(STATUS_RANK, status) ? status : "todo";
}

const serialize = (record) => ({
  problemId: record.problemId,
  status: normalizeStatus(record.status),
  bookmarked: Boolean(record.bookmarked),
  notes: record.notes || "",
  noteUpdatedAt: record.noteUpdatedAt || null,
  code: record.code ?? null,
  board: record.board ?? null,
  visualizer: record.visualizer ?? null,
  hintsRevealed: record.hintsRevealed || 0,
  completedSource: record.completedSource || "",
  completedAt: record.completedAt || null,
  leetcodeSlug: record.leetcodeSlug || PROBLEM_TO_LEETCODE_SLUG[record.problemId] || "",
  updatedAt: record.updatedAt,
});

async function allProgress(userId) {
  const records = await PracticeProgress.find({ user: userId });
  return records.map(serialize);
}

exports.getProgress = async (req, res) => {
  try {
    res.json({ progress: await allProgress(req.user._id) });
  } catch (error) {
    console.error("Get progress error:", error.message);
    res.status(500).json({ error: "Could not load your progress." });
  }
};

exports.upsertProgress = async (req, res) => {
  try {
    const { problemId } = req.params;
    if (!/^[a-z0-9-]{1,100}$/.test(problemId)) {
      return res.status(400).json({ error: "Invalid problem id." });
    }

    const {
      status,
      bookmarked,
      notes,
      noteUpdatedAt,
      code,
      board,
      visualizer,
      hintsRevealed,
      completedSource,
    } = req.body || {};

    if (board != null) {
      if (!Array.isArray(board) || board.length > 500) {
        return res.status(400).json({ error: "Invalid sketchpad data." });
      }
      if (JSON.stringify(board).length > MAX_BOARD_BYTES) {
        return res.status(413).json({ error: "Sketchpad is too large to sync." });
      }
    }
    if (
      visualizer != null &&
      (typeof visualizer !== "object" ||
        Array.isArray(visualizer) ||
        JSON.stringify(visualizer).length > MAX_VISUALIZER_BYTES)
    ) {
      return res.status(400).json({ error: "Invalid visualizer data." });
    }

    const update = {};
    if (status !== undefined) {
      update.status = normalizeStatus(status);
      if (STATUS_RANK[update.status] >= STATUS_RANK.completed) {
        update.completedAt = new Date();
        if (["codetogether", "leetcode", "import"].includes(completedSource)) {
          update.completedSource = completedSource;
        }
      }
    }
    if (typeof bookmarked === "boolean") update.bookmarked = bookmarked;
    if (typeof notes === "string") {
      update.notes = notes.slice(0, 20000);
      update.noteUpdatedAt = noteUpdatedAt ? new Date(noteUpdatedAt) : new Date();
    }
    if (typeof code === "string" || code === null) {
      update.code = code === null ? null : code.slice(0, 50000);
    }
    if (board !== undefined) update.board = board;
    if (visualizer !== undefined) update.visualizer = visualizer;
    if (Number.isFinite(hintsRevealed)) {
      update.hintsRevealed = Math.max(0, Math.min(20, Math.floor(hintsRevealed)));
    }
    update.leetcodeSlug = PROBLEM_TO_LEETCODE_SLUG[problemId] || "";

    const record = await PracticeProgress.findOneAndUpdate(
      { user: req.user._id, problemId },
      { $set: update, $setOnInsert: { user: req.user._id, problemId } },
      { new: true, upsert: true }
    );
    return res.json({ progress: serialize(record) });
  } catch (error) {
    console.error("Upsert progress error:", error.message);
    return res.status(500).json({ error: "Could not save your progress." });
  }
};

function slugify(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function markCompletedFromLeetcode(userId, entries, source) {
  const matched = [];
  const seen = new Set();

  for (const entry of entries) {
    const slug = slugify(entry.slug || entry.titleSlug || entry.title || entry);
    const problemId = LEETCODE_SLUG_TO_PROBLEM[slug];
    if (!problemId || seen.has(problemId)) continue;
    seen.add(problemId);

    const existing = await PracticeProgress.findOne({ user: userId, problemId });
    const currentStatus = normalizeStatus(existing?.status || "todo");
    // LeetCode can prove completion, but it must never downgrade a manual
    // Revision 1/2/3 or Mastered status the user set in CodeTogether.
    const nextStatus =
      STATUS_RANK[currentStatus] >= STATUS_RANK.completed ? currentStatus : "completed";

    await PracticeProgress.findOneAndUpdate(
      { user: userId, problemId },
      {
        $set: {
          status: nextStatus,
          completedSource: source,
          completedAt: entry.timestamp
            ? new Date(Number(entry.timestamp) * 1000)
            : existing?.completedAt || new Date(),
          leetcodeSlug: slug,
        },
        $setOnInsert: { user: userId, problemId },
      },
      { upsert: true, new: true }
    );
    matched.push({ problemId, slug, status: nextStatus });
  }

  return matched;
}

async function fetchLeetcodePublicProfile(username) {
  const query = `
    query CodeTogetherLeetcodeSync($username: String!, $limit: Int!) {
      matchedUser(username: $username) {
        username
        submitStatsGlobal {
          acSubmissionNum { difficulty count submissions }
        }
      }
      recentAcSubmissionList(username: $username, limit: $limit) {
        id
        title
        titleSlug
        timestamp
      }
    }
  `;

  const response = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: `https://leetcode.com/u/${encodeURIComponent(username)}/`,
      "User-Agent": "CodeTogether/1.0 (+https://github.com/yash29032005/CodeTogether)",
    },
    body: JSON.stringify({ query, variables: { username, limit: 20 } }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.errors?.length || !payload.data?.matchedUser) {
    throw new Error("LeetCode profile not found or not public.");
  }
  return payload.data;
}

exports.syncLeetcode = async (req, res) => {
  try {
    const username = String(req.body?.username || req.user.leetcodeUsername || "").trim();
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(username)) {
      return res.status(400).json({ error: "Enter your LeetCode username." });
    }

    const data = await fetchLeetcodePublicProfile(username);
    const recent = Array.isArray(data.recentAcSubmissionList)
      ? data.recentAcSubmissionList
      : [];
    const matched = await markCompletedFromLeetcode(
      req.user._id,
      recent.map((item) => ({ slug: item.titleSlug, title: item.title, timestamp: item.timestamp })),
      "leetcode"
    );

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { leetcodeUsername: username, leetcodeLastSyncedAt: new Date() },
      { new: true }
    );

    const solvedCounts = {};
    for (const row of data.matchedUser.submitStatsGlobal?.acSubmissionNum || []) {
      solvedCounts[row.difficulty] = row.count;
    }

    return res.json({
      message: matched.length
        ? `Synced ${matched.length} completed problem${matched.length === 1 ? "" : "s"} from LeetCode.`
        : "LeetCode profile synced. No matching recent completions were found.",
      username,
      matched,
      recentAccepted: recent.map((item) => ({
        title: item.title,
        slug: item.titleSlug,
        timestamp: item.timestamp,
      })),
      solvedCounts,
      // LeetCode's public profile API only exposes the latest 20 accepted
      // submissions, not a full solved-history list. The import endpoint
      // covers older completions without asking for a LeetCode cookie.
      limitation:
        "Public LeetCode sync checks your latest 20 accepted submissions. Import a solved list once to backfill older problems.",
      progress: await allProgress(req.user._id),
      user: publicUser(user),
    });
  } catch (error) {
    console.error("LeetCode sync error:", error.message);
    return res.status(502).json({
      error: error.message || "Could not sync with LeetCode. Check the username and try again.",
    });
  }
};

exports.importLeetcode = async (req, res) => {
  try {
    const rawItems = Array.isArray(req.body?.items)
      ? req.body.items
      : Array.isArray(req.body?.slugs)
        ? req.body.slugs
        : [];
    if (!rawItems.length || rawItems.length > 5000) {
      return res.status(400).json({ error: "Import a solved-problem list with up to 5,000 entries." });
    }

    const entries = rawItems.map((item) =>
      typeof item === "string"
        ? { slug: item }
        : {
            slug: item.titleSlug || item.slug || item.title,
            title: item.title,
            timestamp: item.timestamp,
          }
    );
    const matched = await markCompletedFromLeetcode(req.user._id, entries, "import");

    return res.json({
      message: `Imported ${matched.length} completed problem${matched.length === 1 ? "" : "s"}.`,
      matched,
      progress: await allProgress(req.user._id),
    });
  } catch (error) {
    console.error("LeetCode import error:", error.message);
    return res.status(500).json({ error: "Could not import that solved list." });
  }
};

exports.LEETCODE_SLUG_TO_PROBLEM = LEETCODE_SLUG_TO_PROBLEM;
