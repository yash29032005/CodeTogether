const express = require("express");
const rateLimit = require("express-rate-limit");
const { collect, summary } = require("../Controller/analytics.controller");
const { optionalAuth } = require("../Middleware/protectauth");

const Router = express.Router();

const collectLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many analytics events. Please slow down." },
});

const summaryLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please slow down." },
});

Router.post("/collect", collectLimiter, optionalAuth, collect);
Router.get("/summary", summaryLimiter, summary);

module.exports = Router;
