const mongoose = require("mongoose");
const Joi = require("joi");

const providerSchema = new mongoose.Schema(
  {
    provider: { type: String, enum: ["google", "github"], required: true },
    providerId: { type: String, required: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      index: true,
    },
    // OAuth-only accounts do not have a local password.
    password: { type: String, default: null },
    avatarUrl: { type: String, default: "", maxlength: 1000 },
    authProviders: { type: [providerSchema], default: [] },
    // Existing accounts created before email verification was introduced stay
    // usable. New password signups explicitly set this to false.
    emailVerified: { type: Boolean, default: true },
    emailVerificationTokenHash: { type: String, default: null },
    emailVerificationExpiresAt: { type: Date, default: null },
    leetcodeUsername: { type: String, default: "", trim: true, maxlength: 40 },
    leetcodeLastSyncedAt: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const User = mongoose.model("Users", userSchema);

function validateSignup(data) {
  return Joi.object({
    name: Joi.string().trim().min(2).max(80).required(),
    email: Joi.string().trim().lowercase().email().max(254).required(),
    password: Joi.string().min(8).max(72).required(),
  }).validate(data, { abortEarly: false });
}

function validateLogin(data) {
  return Joi.object({
    email: Joi.string().trim().lowercase().email().max(254).required(),
    // Keep the minimum at 1 so accounts created under the old 6-character
    // rule are not locked out by a stricter login validator.
    password: Joi.string().min(1).max(72).required(),
  }).validate(data, { abortEarly: false });
}

function publicUser(user) {
  if (!user) return null;
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl || "",
    emailVerified: Boolean(user.emailVerified),
    providers: (user.authProviders || []).map((entry) => entry.provider),
    leetcodeUsername: user.leetcodeUsername || "",
    leetcodeLastSyncedAt: user.leetcodeLastSyncedAt || null,
  };
}

module.exports = { User, validateSignup, validateLogin, publicUser };
