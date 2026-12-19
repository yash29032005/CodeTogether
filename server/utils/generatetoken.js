const { createSession } = require("./sessionStore");

// Backwards-compatible name for older imports. Authentication now uses a
// persistent server-side session (Redis when configured) instead of a
// one-day JWT cookie.
module.exports = (userId, res, req = {}) => createSession(userId, req, res);
