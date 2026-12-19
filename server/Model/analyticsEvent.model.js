const mongoose = require("mongoose");

// First-party, privacy-conscious analytics. We never store raw IP addresses
// or raw visitor ids: the client sends a random visitor id and only its
// SHA-256 hash (salted with the server secret) is kept, which is enough to
// count unique visitors without identifying anyone.
const analyticsEventSchema = new mongoose.Schema(
  {
    visitorHash: { type: String, required: true, index: true },
    sessionHash: { type: String, required: true, index: true },
    type: { type: String, enum: ["pageview", "heartbeat"], required: true },
    // Sanitized pathname only (no query string, so no tokens/secrets).
    path: { type: String, required: true, maxlength: 200 },
    // Referrer hostname only, never the full URL.
    referrerHost: { type: String, default: "", maxlength: 120 },
    device: { type: String, enum: ["mobile", "desktop"], default: "desktop" },
    // Seconds of visible time reported by a heartbeat event.
    durationSeconds: { type: Number, default: 0, min: 0, max: 3600 },
    // Set only when the visitor was signed in; used for aggregate counts.
    user: { type: mongoose.Schema.Types.ObjectId, ref: "Users", default: null },
    // UTC day bucket "YYYY-MM-DD" for fast daily aggregation.
    day: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

analyticsEventSchema.index({ type: 1, day: 1 });
analyticsEventSchema.index({ createdAt: -1 });

const AnalyticsEvent = mongoose.model("AnalyticsEvent", analyticsEventSchema);

module.exports = AnalyticsEvent;
