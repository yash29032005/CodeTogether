const crypto = require("crypto");
const AnalyticsEvent = require("../Model/analyticsEvent.model");
const PracticeProgress = require("../Model/practiceProgress.model");
const { User } = require("../Model/user.model");

function hashId(value) {
  const secret = process.env.SECRETKEY || "codetogether-analytics";
  return crypto.createHash("sha256").update(`${secret}:${value}`).digest("hex");
}

function sanitizePath(value) {
  const raw = String(value || "/").split("?")[0].split("#")[0].trim();
  if (!raw.startsWith("/")) return "/";
  // Collapse blog article paths so top-pages stays readable.
  const cleaned = raw.replace(/[^a-zA-Z0-9\-_/]/g, "").slice(0, 200);
  return cleaned || "/";
}

function referrerHost(value) {
  try {
    return new URL(String(value || "")).hostname.toLowerCase().slice(0, 120);
  } catch {
    return "";
  }
}

function dayKey(date) {
  return date.toISOString().slice(0, 10);
}

function daysAgo(n) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - n);
  return date;
}

// POST /api/analytics/collect — one pageview or heartbeat event.
exports.collect = async (req, res) => {
  try {
    const { visitorId, sessionId, type, path, referrer, device, durationSeconds } =
      req.body || {};

    if (
      typeof visitorId !== "string" ||
      visitorId.length < 8 ||
      visitorId.length > 100 ||
      typeof sessionId !== "string" ||
      sessionId.length < 8 ||
      sessionId.length > 100 ||
      !["pageview", "heartbeat"].includes(type)
    ) {
      return res.status(400).json({ error: "Invalid analytics event." });
    }

    const duration = Math.min(
      3600,
      Math.max(0, Math.round(Number(durationSeconds) || 0))
    );

    await AnalyticsEvent.create({
      visitorHash: hashId(visitorId),
      sessionHash: hashId(sessionId),
      type,
      path: sanitizePath(path),
      referrerHost: referrerHost(referrer),
      device: device === "mobile" ? "mobile" : "desktop",
      durationSeconds: type === "heartbeat" ? duration : 0,
      user: req.user?._id || null,
      day: dayKey(new Date()),
    });

    return res.status(202).json({ ok: true });
  } catch (error) {
    console.error("Analytics collect error:", error.message);
    return res.status(500).json({ error: "Could not record analytics event." });
  }
};

async function uniqueVisitors(match = {}) {
  const rows = await AnalyticsEvent.aggregate([
    { $match: { type: "pageview", ...match } },
    { $group: { _id: "$visitorHash" } },
    { $count: "total" },
  ]);
  return rows[0]?.total || 0;
}

function growthPercent(current, previous) {
  if (!previous) return current ? 100 : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

let summaryCache = null;
let summaryCacheAt = 0;

// GET /api/analytics/summary — public aggregates only, no per-user data.
// Cached for 60s; if the database hiccups, the last good summary is served
// instead of an error page.
exports.summary = async (req, res) => {
  if (summaryCache && Date.now() - summaryCacheAt < 60000) {
    return res.json(summaryCache);
  }
  try {
    const today = dayKey(new Date());
    const since30 = dayKey(daysAgo(29));
    const since7 = dayKey(daysAgo(6));
    const prev7Start = dayKey(daysAgo(13));
    const prev7End = dayKey(daysAgo(7));

    const [
      totalViews,
      totalUniques,
      uniquesToday,
      uniques7d,
      uniques30d,
      prevUniques7d,
      views7d,
      prevViews7d,
      timeAgg,
      sessionAgg,
      dailyAgg,
      topPagesAgg,
      registeredUsers,
      problemsCompleted,
    ] = await Promise.all([
      AnalyticsEvent.countDocuments({ type: "pageview" }),
      uniqueVisitors(),
      uniqueVisitors({ day: today }),
      uniqueVisitors({ day: { $gte: since7 } }),
      uniqueVisitors({ day: { $gte: since30 } }),
      uniqueVisitors({ day: { $gte: prev7Start, $lte: prev7End } }),
      AnalyticsEvent.countDocuments({ type: "pageview", day: { $gte: since7 } }),
      AnalyticsEvent.countDocuments({
        type: "pageview",
        day: { $gte: prev7Start, $lte: prev7End },
      }),
      AnalyticsEvent.aggregate([
        { $match: { type: "heartbeat" } },
        { $group: { _id: null, total: { $sum: "$durationSeconds" } } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { type: "heartbeat" } },
        {
          $group: {
            _id: "$sessionHash",
            seconds: { $sum: "$durationSeconds" },
          },
        },
        {
          $group: {
            _id: null,
            sessions: { $sum: 1 },
            avgSeconds: { $avg: "$seconds" },
          },
        },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { type: "pageview", day: { $gte: since30 } } },
        {
          $group: {
            _id: "$day",
            views: { $sum: 1 },
            visitors: { $addToSet: "$visitorHash" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { type: "pageview" } },
        { $group: { _id: "$path", views: { $sum: 1 } } },
        { $sort: { views: -1 } },
        { $limit: 8 },
      ]),
      User.countDocuments({}),
      PracticeProgress.countDocuments({
        status: {
          $in: ["completed", "revision-1", "revision-2", "revision-3", "mastered", "solved"],
        },
      }),
    ]);

    const byDay = new Map(
      dailyAgg.map((row) => [
        row._id,
        { day: row._id, views: row.views, uniques: row.visitors.length },
      ])
    );
    const daily = [];
    for (let i = 29; i >= 0; i -= 1) {
      const key = dayKey(daysAgo(i));
      daily.push(byDay.get(key) || { day: key, views: 0, uniques: 0 });
    }

    const payload = {
      totalViews,
      totalUniqueVisitors: totalUniques,
      uniqueToday: uniquesToday,
      uniqueLast7Days: uniques7d,
      uniqueLast30Days: uniques30d,
      totalTimeSeconds: timeAgg[0]?.total || 0,
      averageSessionSeconds: Math.round(sessionAgg[0]?.avgSeconds || 0),
      totalSessions: sessionAgg[0]?.sessions || 0,
      growth: {
        uniquesPercent: growthPercent(uniques7d, prevUniques7d),
        viewsPercent: growthPercent(views7d, prevViews7d),
      },
      daily,
      topPages: topPagesAgg.map((row) => ({ path: row._id, views: row.views })),
      registeredUsers,
      problemsCompleted,
      generatedAt: new Date().toISOString(),
    };
    summaryCache = payload;
    summaryCacheAt = Date.now();
    return res.json(payload);
  } catch (error) {
    console.error("Analytics summary error:", error.message);
    if (summaryCache) return res.json(summaryCache);
    return res.status(503).json({ error: "Could not load analytics summary." });
  }
};
