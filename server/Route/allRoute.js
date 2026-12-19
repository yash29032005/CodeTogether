const express = require("express");
const Router = express.Router();
const prompt = require("./prompt.route");
const auth = require("./auth.routes");
const practice = require("./practice.route");
const analytics = require("./analytics.route");

Router.use("/ai", prompt);
Router.use("/auth", auth);
Router.use("/practice", practice);
Router.use("/analytics", analytics);

module.exports = Router;
