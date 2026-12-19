const jwt = require("jsonwebtoken");
const { User } = require("../Model/user.model");
const {
  LEGACY_COOKIE_NAME,
  clearAuthCookies,
  createSession,
  getSession,
} = require("../utils/sessionStore");

async function loadUser(userId) {
  if (!userId) return null;
  return User.findById(userId).select(
    "-password -emailVerificationTokenHash -emailVerificationExpiresAt"
  );
}

/**
 * Attaches req.user when a valid session exists and otherwise continues as a
 * guest. A missing/expired session is a normal signed-out state, never an
 * error toast on page load.
 */
async function optionalAuth(req, res, next) {
  try {
    req.user = null;
    req.session = await getSession(req, res);
    if (req.session?.userId) {
      req.user = await loadUser(req.session.userId);
      if (!req.user) clearAuthCookies(req, res);
      return next();
    }

    // One-time migration for users who still have the old one-day JWT cookie:
    // exchange it for the new persistent server-side session silently.
    const legacyToken = req.cookies?.[LEGACY_COOKIE_NAME];
    if (legacyToken && process.env.SECRETKEY) {
      try {
        const decoded = jwt.verify(legacyToken, process.env.SECRETKEY);
        const user = await loadUser(decoded.userId);
        if (user) {
          req.session = await createSession(user._id, req, res);
          req.user = user;
          return next();
        }
      } catch {
        clearAuthCookies(req, res);
      }
    }

    return next();
  } catch (error) {
    console.error("Auth session check failed:", error.message);
    req.user = null;
    return next();
  }
}

function protectauth(req, res, next) {
  return optionalAuth(req, res, () => {
    if (!req.user) {
      return res.status(401).json({
        error: "Please sign in to continue.",
        code: "AUTH_REQUIRED",
      });
    }
    return next();
  });
}

module.exports = protectauth;
module.exports.optionalAuth = optionalAuth;
