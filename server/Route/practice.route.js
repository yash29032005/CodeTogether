const express = require("express");
const rateLimit = require("express-rate-limit");
const protectauth = require("../Middleware/protectauth");
const {
  getProgress,
  upsertProgress,
  syncLeetcode,
  importLeetcode,
} = require("../Controller/practice.controller");

const Router = express.Router();
const syncLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many LeetCode sync attempts. Please wait a minute." },
});

// The workspace requires sign-in; progress, notes, code, sketches, and
// visualizer inputs are stored per account.
Router.get("/progress", protectauth, getProgress);
Router.put("/progress/:problemId", protectauth, upsertProgress);
Router.post("/leetcode/sync", protectauth, syncLimiter, syncLeetcode);
Router.post("/leetcode/import", protectauth, syncLimiter, importLeetcode);

module.exports = Router;
