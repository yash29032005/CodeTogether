const express = require("express");
const protectauth = require("../Middleware/protectauth");
const {
  getProgress,
  upsertProgress,
} = require("../Controller/practice.controller");

const Router = express.Router();

// Practice progress is per-account; guests keep progress in localStorage.
Router.get("/progress", protectauth, getProgress);
Router.put("/progress/:problemId", protectauth, upsertProgress);

module.exports = Router;
