const mongoose = require("mongoose");

// The old schema had a unique index on `name`, so two different accounts
// could not share a display name (Google OAuth failed with E11000 duplicate
// key on name_1). Names are not unique anymore; drop the legacy index once
// at startup. Safe to run repeatedly: a missing index is ignored.
async function dropLegacyNameIndex() {
  try {
    const { User } = require("../Model/user.model");
    await User.collection.dropIndex("name_1");
    console.log("Dropped legacy unique index name_1 on users");
  } catch (error) {
    if (error.codeName !== "IndexNotFound" && error.code !== 27) {
      console.error("Legacy name index cleanup error:", error.message);
    }
  }
}

let connecting = false;
let retryTimer = null;
let retryDelayMs = 2000;
let indexCleanupDone = false;

function scheduleReconnect() {
  if (retryTimer || connecting) return;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    connectToDB();
  }, retryDelayMs);
  retryDelayMs = Math.min(retryDelayMs * 2, 60000);
}

// MongoDB connections can drop (Atlas maintenance, network blips, free-tier
// limits). Without a reconnect loop every DB query then buffers for ~10s and
// fails, which surfaced as "Analytics are temporarily unavailable" while
// /api/health still looked fine. Keep retrying with backoff until connected.
async function connectToDB() {
  if (connecting || mongoose.connection.readyState === 1) return;
  if (!process.env.MONGO_URL) {
    console.error("MONGO_URL is not set; database features are unavailable.");
    return;
  }
  connecting = true;
  try {
    await mongoose.connect(process.env.MONGO_URL, {
      serverSelectionTimeoutMS: 8000,
      heartbeatFrequencyMS: 10000,
      maxPoolSize: 10,
    });
    retryDelayMs = 2000;
    console.log("MongoDB connected successfully");
    if (!indexCleanupDone) {
      indexCleanupDone = true;
      await dropLegacyNameIndex();
    }
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    scheduleReconnect();
  } finally {
    connecting = false;
  }
}

mongoose.connection.on("disconnected", () => {
  console.error("MongoDB disconnected; scheduling reconnect.");
  scheduleReconnect();
});
mongoose.connection.on("error", (error) => {
  console.error("MongoDB connection error event:", error.message);
});

function dbStatus() {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  return states[mongoose.connection.readyState] || "unknown";
}

module.exports = connectToDB;
module.exports.dbStatus = dbStatus;
