const crypto = require("crypto");
const bcrypt = require("bcrypt");
const { User, validateSignup, validateLogin, publicUser } = require("../Model/user.model");
const {
  cookieOptions,
  createSession,
  destroySession,
  sessionStoreStatus,
} = require("../utils/sessionStore");
const {
  emailConfigured,
  normalizeEmail,
  sendVerificationEmail,
  validateEmailDeliverability,
} = require("../utils/email");

const OAUTH_STATE_COOKIE = "ct_oauth_state";

function webUrl() {
  return String(process.env.WEB_URL || "http://localhost:5173").replace(/\/$/, "");
}

function apiBaseUrl(req) {
  if (process.env.API_BASE_URL) return process.env.API_BASE_URL.replace(/\/$/, "");
  return `${req.protocol}://${req.get("host")}`;
}

function providerConfig(provider, req) {
  if (provider === "google") {
    return {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackUrl:
        process.env.GOOGLE_CALLBACK_URL || `${apiBaseUrl(req)}/api/auth/google/callback`,
    };
  }
  return {
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackUrl:
      process.env.GITHUB_CALLBACK_URL || `${apiBaseUrl(req)}/api/auth/github/callback`,
  };
}

function providerConfigured(provider, req) {
  const config = providerConfig(provider, req);
  return Boolean(config.clientId && config.clientSecret);
}

function safeReturnTo(value) {
  const path = String(value || "/editor");
  return path.startsWith("/") && !path.startsWith("//") ? path.slice(0, 200) : "/editor";
}

function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

async function issueVerification(user, req) {
  const token = crypto.randomBytes(32).toString("base64url");
  user.emailVerificationTokenHash = hashToken(token);
  user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  // The email link hits the backend directly so verification succeeds even
  // if the frontend deployment or its API URL is stale; the backend then
  // redirects to the frontend close-this-tab page.
  const verificationUrl = `${apiBaseUrl(req)}/api/auth/verify-email-link?token=${encodeURIComponent(token)}`;
  let delivery = { sent: false, reason: "email-not-configured" };
  try {
    delivery = await sendVerificationEmail({
      email: user.email,
      name: user.name,
      verificationUrl,
    });
  } catch (error) {
    console.error("Verification email error:", error.message);
    delivery = { sent: false, reason: "email-send-failed" };
  }

  return {
    ...delivery,
    // Only expose the link outside production so local signup can be tested
    // before an email provider is configured.
    ...(process.env.NODE_ENV !== "production" && !delivery.sent
      ? { verificationUrl }
      : {}),
  };
}

async function signIn(user, req, res) {
  user.lastLoginAt = new Date();
  await user.save();
  const session = await createSession(user._id, req, res);
  return session;
}

exports.providers = (req, res) => {
  res.json({
    google: providerConfigured("google", req),
    github: providerConfigured("github", req),
    emailVerification: emailConfigured(),
    session: sessionStoreStatus(),
  });
};

exports.signup = async (req, res) => {
  try {
    const { error, value } = validateSignup(req.body || {});
    if (error) {
      return res.status(400).json({ error: error.details[0].message.replaceAll('"', "") });
    }

    const email = normalizeEmail(value.email);
    const deliverability = await validateEmailDeliverability(email);
    if (!deliverability.valid) return res.status(400).json({ error: deliverability.error });

    let user = await User.findOne({ email });
    if (user?.emailVerified) {
      return res.status(409).json({
        error: "An account with this email already exists. Sign in instead.",
        code: "ACCOUNT_EXISTS",
      });
    }

    const passwordHash = await bcrypt.hash(value.password, 12);
    if (!user) {
      user = new User({
        name: value.name.trim(),
        email,
        password: passwordHash,
        emailVerified: false,
      });
    } else {
      // Re-registering an unverified address updates the pending account and
      // sends a fresh verification link instead of creating a duplicate.
      user.name = value.name.trim();
      user.password = passwordHash;
      user.emailVerified = false;
    }
    await user.save();

    const delivery = await issueVerification(user, req);
    return res.status(201).json({
      message: delivery.sent
        ? "Check your inbox to verify your email."
        : "Account created. Email delivery is not configured yet, so verification is pending.",
      email,
      emailSent: delivery.sent,
      ...(delivery.verificationUrl ? { verificationUrl: delivery.verificationUrl } : {}),
    });
  } catch (error) {
    console.error("Signup error:", error.message);
    return res.status(500).json({ error: "Could not create your account. Try again." });
  }
};

exports.resendVerification = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const user = email ? await User.findOne({ email }) : null;
    let delivery = { sent: false };
    if (user && !user.emailVerified) delivery = await issueVerification(user, req);

    // Generic response avoids revealing whether an address is registered.
    return res.json({
      message: "If that account still needs verification, a new link is on its way.",
      emailSent: Boolean(delivery.sent),
      ...(delivery.verificationUrl ? { verificationUrl: delivery.verificationUrl } : {}),
    });
  } catch (error) {
    console.error("Resend verification error:", error.message);
    return res.status(500).json({ error: "Could not resend the verification email." });
  }
};

async function verifyByToken(token, req, res) {
  if (!token) return { error: "Verification link is missing.", code: "VERIFICATION_MISSING" };
  const user = await User.findOne({
    emailVerificationTokenHash: hashToken(token),
    emailVerificationExpiresAt: { $gt: new Date() },
  });
  if (!user) {
    return {
      error: "This verification link is invalid or has expired. Request a new one.",
      code: "VERIFICATION_EXPIRED",
    };
  }
  user.emailVerified = true;
  user.emailVerificationTokenHash = null;
  user.emailVerificationExpiresAt = null;
  await signIn(user, req, res);
  return { user };
}

exports.verifyEmail = async (req, res) => {
  try {
    const result = await verifyByToken(String(req.body?.token || ""), req, res);
    if (result.error) {
      return res
        .status(400)
        .json({ error: result.error, code: result.code });
    }
    return res.json({
      message: "Email verified. Welcome to CodeTogether.",
      user: publicUser(result.user),
    });
  } catch (error) {
    console.error("Verify email error:", error.message);
    return res.status(500).json({ error: "Could not verify your email. Try again." });
  }
};

// Email links land here first: verification happens on the backend, then the
// browser is sent to the frontend page that signals the original tab and
// closes itself. This keeps verification working even if the frontend
// deployment is stale.
exports.verifyEmailLink = async (req, res) => {
  const done = (status, email = "") =>
    res.redirect(
      `${webUrl()}/verify-email?status=${status}${
        email ? `&email=${encodeURIComponent(email)}` : ""
      }`
    );
  try {
    const result = await verifyByToken(String(req.query?.token || ""), req, res);
    if (result.error) return done("error");
    return done("success", result.user.email);
  } catch (error) {
    console.error("Verify email link error:", error.message);
    return done("error");
  }
};

exports.verificationStatus = async (req, res) => {
  try {
    const email = normalizeEmail(req.query?.email);
    if (!email) return res.json({ verified: false });
    const user = await User.findOne({ email }).select("emailVerified");
    // Unknown and unverified addresses look the same from outside; the
    // original signup tab polls this to show "verified" once the link in
    // the email tab has been clicked.
    return res.json({ verified: Boolean(user?.emailVerified) });
  } catch (error) {
    console.error("Verification status error:", error.message);
    return res.json({ verified: false });
  }
};

exports.login = async (req, res) => {
  try {
    const { error, value } = validateLogin(req.body || {});
    if (error) {
      return res.status(400).json({ error: error.details[0].message.replaceAll('"', "") });
    }

    const email = normalizeEmail(value.email);
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Email or password is incorrect." });
    }
    if (!user.password) {
      const providers = (user.authProviders || []).map((entry) => entry.provider);
      return res.status(400).json({
        error: providers.length
          ? `This account uses ${providers.join(" / ")} sign-in.`
          : "This account does not use password sign-in.",
        code: "OAUTH_ACCOUNT",
      });
    }

    const matches = await bcrypt.compare(value.password, user.password);
    if (!matches) return res.status(401).json({ error: "Email or password is incorrect." });

    if (!user.emailVerified) {
      return res.status(403).json({
        error: "Verify your email before signing in.",
        code: "EMAIL_NOT_VERIFIED",
        email,
      });
    }

    await signIn(user, req, res);
    return res.json({ message: "Signed in.", user: publicUser(user) });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ error: "Could not sign you in. Try again." });
  }
};

exports.logout = async (req, res) => {
  await destroySession(req, res);
  return res.json({ message: "Signed out." });
};

exports.me = (req, res) => {
  // Guests get a calm 200 with user:null. This is what stops the old
  // "token has expired" message from appearing when simply opening the site.
  return res.json({ user: publicUser(req.user), authenticated: Boolean(req.user) });
};

exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: "Account not found." });

    if (typeof req.body?.name === "string") {
      const name = req.body.name.trim();
      if (name.length < 2 || name.length > 80) {
        return res.status(400).json({ error: "Name must be between 2 and 80 characters." });
      }
      user.name = name;
    }
    if (typeof req.body?.leetcodeUsername === "string") {
      const username = req.body.leetcodeUsername.trim();
      if (username && !/^[A-Za-z0-9_-]{1,40}$/.test(username)) {
        return res.status(400).json({ error: "Enter a valid LeetCode username." });
      }
      user.leetcodeUsername = username;
    }

    await user.save();
    return res.json({ user: publicUser(user) });
  } catch (error) {
    console.error("Update profile error:", error.message);
    return res.status(500).json({ error: "Could not update your profile." });
  }
};

function oauthStart(provider) {
  return (req, res) => {
    const config = providerConfig(provider, req);
    if (!config.clientId || !config.clientSecret) {
      return res.redirect(
        `${webUrl()}/?auth_error=${encodeURIComponent(`${provider} sign-in is not configured yet.`)}`
      );
    }

    const state = crypto.randomBytes(24).toString("base64url");
    const returnTo = safeReturnTo(req.query.returnTo);
    res.cookie(
      OAUTH_STATE_COOKIE,
      JSON.stringify({ state, provider, returnTo }),
      { ...cookieOptions(req), maxAge: 10 * 60 * 1000 }
    );

    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.callbackUrl,
      state,
      response_type: "code",
    });
    if (provider === "google") {
      params.set("scope", "openid email profile");
      params.set("prompt", "select_account");
      return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
    }

    params.set("scope", "read:user user:email");
    return res.redirect(`https://github.com/login/oauth/authorize?${params}`);
  };
}

async function exchangeGoogleCode(req, code) {
  const config = providerConfig("google", req);
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.callbackUrl,
      grant_type: "authorization_code",
    }),
  });
  const tokenData = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || !tokenData.access_token) {
    throw new Error("Google sign-in could not be completed.");
  }

  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const profile = await profileResponse.json().catch(() => ({}));
  if (!profileResponse.ok || !profile.sub || !profile.email || !profile.email_verified) {
    throw new Error("Google did not return a verified email address.");
  }
  return {
    providerId: String(profile.sub),
    email: normalizeEmail(profile.email),
    name: profile.name || profile.email.split("@")[0],
    avatarUrl: profile.picture || "",
  };
}

async function exchangeGithubCode(req, code) {
  const config = providerConfig("github", req);
  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.callbackUrl,
    }),
  });
  const tokenData = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || !tokenData.access_token) {
    throw new Error("GitHub sign-in could not be completed.");
  }

  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${tokenData.access_token}`,
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const [profileResponse, emailsResponse] = await Promise.all([
    fetch("https://api.github.com/user", { headers }),
    fetch("https://api.github.com/user/emails", { headers }),
  ]);
  const profile = await profileResponse.json().catch(() => ({}));
  const emails = await emailsResponse.json().catch(() => []);
  const verifiedEmail = Array.isArray(emails)
    ? emails.find((entry) => entry.primary && entry.verified) ||
      emails.find((entry) => entry.verified)
    : null;

  if (!profileResponse.ok || !profile.id || !verifiedEmail?.email) {
    throw new Error("GitHub did not return a verified email address.");
  }
  return {
    providerId: String(profile.id),
    email: normalizeEmail(verifiedEmail.email),
    name: profile.name || profile.login || verifiedEmail.email.split("@")[0],
    avatarUrl: profile.avatar_url || "",
  };
}

async function upsertOAuthUser(provider, profile) {
  let user = await User.findOne({
    authProviders: { $elemMatch: { provider, providerId: profile.providerId } },
  });
  if (!user) user = await User.findOne({ email: profile.email });

  if (!user) {
    user = new User({
      name: profile.name,
      email: profile.email,
      password: null,
      avatarUrl: profile.avatarUrl,
      emailVerified: true,
      authProviders: [{ provider, providerId: profile.providerId }],
    });
  } else {
    const linked = (user.authProviders || []).some(
      (entry) => entry.provider === provider && entry.providerId === profile.providerId
    );
    if (!linked) user.authProviders.push({ provider, providerId: profile.providerId });
    user.emailVerified = true;
    user.emailVerificationTokenHash = null;
    user.emailVerificationExpiresAt = null;
    if (!user.avatarUrl && profile.avatarUrl) user.avatarUrl = profile.avatarUrl;
    if (!user.name && profile.name) user.name = profile.name;
  }

  await user.save();
  return user;
}

function oauthCallback(provider) {
  return async (req, res) => {
    let returnTo = "/editor";
    try {
      const saved = JSON.parse(req.cookies?.[OAUTH_STATE_COOKIE] || "{}");
      returnTo = safeReturnTo(saved.returnTo);
      res.cookie(OAUTH_STATE_COOKIE, "", {
        ...cookieOptions(req),
        maxAge: undefined,
        expires: new Date(0),
      });

      if (req.query.error) throw new Error(`${provider} sign-in was cancelled.`);
      if (!req.query.code || !saved.state || saved.state !== req.query.state || saved.provider !== provider) {
        throw new Error("Sign-in session expired. Please try again.");
      }

      const profile =
        provider === "google"
          ? await exchangeGoogleCode(req, String(req.query.code))
          : await exchangeGithubCode(req, String(req.query.code));
      const user = await upsertOAuthUser(provider, profile);
      await signIn(user, req, res);
      return res.redirect(`${webUrl()}${returnTo}`);
    } catch (error) {
      console.error(`${provider} OAuth error:`, error.message);
      return res.redirect(`${webUrl()}/?auth_error=${encodeURIComponent(error.message)}`);
    }
  };
}

exports.googleStart = oauthStart("google");
exports.googleCallback = oauthCallback("google");
exports.githubStart = oauthStart("github");
exports.githubCallback = oauthCallback("github");
