const crypto = require("crypto");
const Session = require("../Model/session.model");

const COOKIE_NAME = "ct_session";
const LEGACY_COOKIE_NAME = "jwt";
const DEFAULT_TTL_DAYS = 30;
const TOUCH_AFTER_MS = 60 * 60 * 1000;

let redisClient = null;
let redisReady = false;
let redisUnavailableUntil = 0;

function ttlMs() {
  const days = Number(process.env.SESSION_TTL_DAYS || DEFAULT_TTL_DAYS);
  const safeDays = Number.isFinite(days) ? Math.min(90, Math.max(1, days)) : DEFAULT_TTL_DAYS;
  return safeDays * 24 * 60 * 60 * 1000;
}

function hashSessionId(sessionId) {
  return crypto.createHash("sha256").update(String(sessionId)).digest("hex");
}

function requestHost(req) {
  return String(req?.headers?.host || "").split(":")[0].toLowerCase();
}

function originHost(req) {
  try {
    return new URL(req?.headers?.origin || "").hostname.toLowerCase();
  } catch {
    return "";
  }
}

function webHost() {
  try {
    const first = String(process.env.WEB_URLS || process.env.WEB_URL || "")
      .split(",")[0]
      .trim();
    return first ? new URL(first).hostname.toLowerCase() : "";
  } catch {
    return "";
  }
}

function cookieOptions(req) {
  const configuredSameSite = String(process.env.COOKIE_SAMESITE || "").toLowerCase();
  // OAuth callbacks arrive as top-level navigations from Google/GitHub with
  // no Origin header, so Origin alone cannot decide SameSite: the session
  // cookie got Lax and the cross-site frontend could not send it back,
  // making OAuth login look signed-out while manual login (which has an
  // Origin) worked. Compare the configured web host with this API host too.
  const host = requestHost(req);
  const crossSite = Boolean(
    (originHost(req) && originHost(req) !== host) ||
      (webHost() && host && webHost() !== host)
  );
  const sameSite = ["lax", "strict", "none"].includes(configuredSameSite)
    ? configuredSameSite
    : crossSite
      ? "none"
      : "lax";
  const forwardedProto = String(req?.headers?.["x-forwarded-proto"] || "").split(",")[0];
  const secure =
    process.env.COOKIE_SECURE === "true" ||
    sameSite === "none" ||
    process.env.NODE_ENV === "production" ||
    forwardedProto === "https" ||
    req?.protocol === "https";

  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "false" && sameSite !== "none" ? false : secure,
    sameSite,
    path: "/",
    maxAge: ttlMs(),
  };
}

function clearAuthCookies(req, res) {
  const options = { ...cookieOptions(req), maxAge: undefined, expires: new Date(0) };
  res.cookie(COOKIE_NAME, "", options);
  res.cookie(LEGACY_COOKIE_NAME, "", options);
}

async function getRedis() {
  if (!process.env.REDIS_URL || Date.now() < redisUnavailableUntil) return null;
  if (redisClient && redisReady) return redisClient;

  try {
    if (!redisClient) {
      // Required lazily so local development without Redis stays simple.
      const { createClient } = require("redis");
      redisClient = createClient({
        url: process.env.REDIS_URL,
        socket: {
          connectTimeout: 2500,
          reconnectStrategy: false,
        },
      });
      redisClient.on("error", (error) => {
        redisReady = false;
        redisUnavailableUntil = Date.now() + 60 * 1000;
        console.error("Redis session store unavailable:", error.message);
      });
    }
    if (!redisClient.isOpen) await redisClient.connect();
    redisReady = true;
    return redisClient;
  } catch (error) {
    redisReady = false;
    redisUnavailableUntil = Date.now() + 60 * 1000;
    console.error("Redis session store unavailable, using MongoDB fallback:", error.message);
    return null;
  }
}

function redisKey(sessionHash) {
  return `codetogether:session:${sessionHash}`;
}

async function saveSession(sessionHash, payload) {
  const redis = await getRedis();
  if (redis) {
    await redis.set(redisKey(sessionHash), JSON.stringify(payload), {
      PX: ttlMs(),
    });
    return "redis";
  }

  await Session.findOneAndUpdate(
    { sessionHash },
    {
      $set: {
        user: payload.userId,
        userAgent: payload.userAgent || "",
        lastSeenAt: new Date(payload.lastSeenAt),
        expiresAt: new Date(payload.expiresAt),
      },
      $setOnInsert: { sessionHash },
    },
    { upsert: true, new: true }
  );
  return "mongodb";
}

async function readSession(sessionHash) {
  const redis = await getRedis();
  if (redis) {
    const raw = await redis.get(redisKey(sessionHash));
    if (!raw) return null;
    try {
      return { ...JSON.parse(raw), store: "redis" };
    } catch {
      await redis.del(redisKey(sessionHash));
      return null;
    }
  }

  const record = await Session.findOne({ sessionHash }).lean();
  if (!record || new Date(record.expiresAt).getTime() <= Date.now()) return null;
  return {
    userId: String(record.user),
    userAgent: record.userAgent || "",
    createdAt: record.createdAt ? new Date(record.createdAt).getTime() : Date.now(),
    lastSeenAt: record.lastSeenAt ? new Date(record.lastSeenAt).getTime() : Date.now(),
    expiresAt: new Date(record.expiresAt).getTime(),
    store: "mongodb",
  };
}

async function createSession(userId, req, res) {
  const sessionId = crypto.randomBytes(32).toString("base64url");
  const now = Date.now();
  const payload = {
    userId: String(userId),
    userAgent: String(req?.headers?.["user-agent"] || "").slice(0, 300),
    createdAt: now,
    lastSeenAt: now,
    expiresAt: now + ttlMs(),
  };
  const store = await saveSession(hashSessionId(sessionId), payload);
  res.cookie(COOKIE_NAME, sessionId, cookieOptions(req));
  // The old one-day JWT cookie is no longer the source of truth.
  res.cookie(LEGACY_COOKIE_NAME, "", {
    ...cookieOptions(req),
    maxAge: undefined,
    expires: new Date(0),
  });
  return { ...payload, store };
}

async function getSession(req, res) {
  const sessionId = req?.cookies?.[COOKIE_NAME];
  if (!sessionId) return null;

  const sessionHash = hashSessionId(sessionId);
  const session = await readSession(sessionHash);
  if (!session || session.expiresAt <= Date.now()) {
    if (res) clearAuthCookies(req, res);
    return null;
  }

  // Sliding renewal: returning tomorrow (or next week) keeps the same
  // signed-in session instead of forcing a fresh login every day.
  if (Date.now() - Number(session.lastSeenAt || 0) > TOUCH_AFTER_MS) {
    const renewed = {
      userId: session.userId,
      userAgent: session.userAgent || "",
      createdAt: session.createdAt || Date.now(),
      lastSeenAt: Date.now(),
      expiresAt: Date.now() + ttlMs(),
    };
    await saveSession(sessionHash, renewed);
    if (res) res.cookie(COOKIE_NAME, sessionId, cookieOptions(req));
    return { ...renewed, store: session.store };
  }

  return session;
}

async function destroySession(req, res) {
  const sessionId = req?.cookies?.[COOKIE_NAME];
  if (sessionId) {
    const sessionHash = hashSessionId(sessionId);
    const redis = await getRedis();
    if (redis) await redis.del(redisKey(sessionHash));
    await Session.deleteOne({ sessionHash }).catch(() => null);
  }
  if (res) clearAuthCookies(req, res);
}

function sessionStoreStatus() {
  return {
    redisConfigured: Boolean(process.env.REDIS_URL),
    redisReady,
    fallback: "mongodb",
    ttlDays: Math.round(ttlMs() / (24 * 60 * 60 * 1000)),
  };
}

module.exports = {
  COOKIE_NAME,
  LEGACY_COOKIE_NAME,
  clearAuthCookies,
  cookieOptions,
  createSession,
  destroySession,
  getSession,
  sessionStoreStatus,
};
