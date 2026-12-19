const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  signup,
  login,
  me,
  logout,
  providers,
  resendVerification,
  verifyEmail,
  updateProfile,
  googleStart,
  googleCallback,
  githubStart,
  githubCallback,
} = require("../Controller/auth.controller");
const protectauth = require("../Middleware/protectauth");
const { optionalAuth } = require("../Middleware/protectauth");

const Router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please wait and try again." },
});

Router.get("/providers", providers);
Router.post("/signup", authLimiter, signup);
Router.post("/login", authLimiter, login);
Router.post("/resend-verification", authLimiter, resendVerification);
Router.post("/verify-email", authLimiter, verifyEmail);
Router.post("/logout", logout);
Router.get("/logout", logout); // legacy clients
Router.get("/me", optionalAuth, me);
Router.patch("/profile", protectauth, updateProfile);

Router.get("/google", googleStart);
Router.get("/google/callback", googleCallback);
Router.get("/github", githubStart);
Router.get("/github/callback", githubCallback);

module.exports = Router;
