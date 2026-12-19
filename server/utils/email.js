const dns = require("dns").promises;
const nodemailer = require("nodemailer");

const DISPOSABLE_DOMAINS = new Set([
  "10minutemail.com",
  "guerrillamail.com",
  "mailinator.com",
  "tempmail.com",
  "temp-mail.org",
  "throwawaymail.com",
  "yopmail.com",
]);

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

async function validateEmailDeliverability(email) {
  const normalized = normalizeEmail(email);
  const domain = normalized.split("@")[1] || "";
  if (!domain || !domain.includes(".")) {
    return { valid: false, error: "Enter a valid email address." };
  }
  if (DISPOSABLE_DOMAINS.has(domain)) {
    return { valid: false, error: "Use a permanent email address." };
  }

  try {
    const mx = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, reject) => setTimeout(() => reject(new Error("DNS timeout")), 2500)),
    ]);
    if (mx.length) return { valid: true };
  } catch (error) {
    if (["ENOTFOUND", "ENODATA", "NXDOMAIN"].includes(error.code)) {
      return { valid: false, error: "That email domain does not accept mail." };
    }
    // A temporary DNS failure should not block signup; the verification
    // link is still the real proof that the inbox belongs to the user.
    return { valid: true, warning: "domain-check-skipped" };
  }

  try {
    const addresses = await dns.resolve(domain);
    return addresses.length
      ? { valid: true }
      : { valid: false, error: "That email domain does not accept mail." };
  } catch {
    return { valid: false, error: "That email domain does not accept mail." };
  }
}

// Email can be sent three ways, checked in this order:
//  1. Brevo HTTPS API — works with a verified sender email address, no
//     owned domain required, and no SMTP port needed. This is the option
//     that works on hosts that block outbound SMTP ports (for example,
//     Render free web services block ports 25/465/587, so SMTP times out).
//  2. SMTP (Brevo, Gmail app password, or any SMTP provider) — also works
//     with a verified sender email, but needs outbound SMTP ports open.
//  3. Resend API — needs a verified sending domain.
// EMAIL_FROM is required for all and must be an address the provider has
// verified for this account.
function brevoApiConfigured() {
  return Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_FROM);
}

function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.EMAIL_FROM
  );
}

function resendConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

function emailConfigured() {
  return brevoApiConfigured() || smtpConfigured() || resendConfigured();
}

function emailProvider() {
  if (brevoApiConfigured()) return "brevo-api";
  if (smtpConfigured()) return "smtp";
  if (resendConfigured()) return "resend";
  return null;
}

function parseEmailFrom(value) {
  // Host dashboards (Render etc.) store env values literally, so a value
  // pasted with surrounding quotes keeps them. Strip quotes and extract the
  // address wherever it appears instead of requiring one exact format.
  const raw = String(value || "")
    .trim()
    .replace(/^["']+|["']+$/g, "")
    .trim();
  const bracketed = raw.match(/^(.*?)<([^>]+)>/);
  if (bracketed) {
    return {
      name: bracketed[1].trim().replace(/^["']+|["']+$/g, "") || "CodeTogether",
      email: bracketed[2].trim(),
    };
  }
  const bare = raw.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  return { name: "CodeTogether", email: bare ? bare[0] : raw };
}

let transporter = null;
function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      // Port 465 uses implicit TLS; 587 upgrades with STARTTLS.
      secure: process.env.SMTP_SECURE
        ? process.env.SMTP_SECURE === "true"
        : port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return transporter;
}

function verificationContent({ name, verificationUrl }) {
  const safeName = String(name || "there").replace(/[<>&]/g, "");
  return {
    subject: "Verify your CodeTogether email",
    text: `Hi ${name || "there"},\n\nVerify your CodeTogether account:\n${verificationUrl}\n\nThis link expires in 24 hours. If you did not create this account, ignore this email.`,
    html: `<p>Hi ${safeName},</p><p>Verify your CodeTogether account:</p><p><a href="${verificationUrl}">Verify email</a></p><p>This link expires in 24 hours. If you did not create this account, ignore this email.</p>`,
  };
}

async function sendViaBrevoApi({ email, name, verificationUrl }) {
  const { subject, text, html } = verificationContent({ name, verificationUrl });
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: parseEmailFrom(process.env.EMAIL_FROM),
      to: [{ email }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Verification email failed (${response.status}): ${detail.slice(0, 200)}`);
  }
  return { sent: true, provider: "brevo-api" };
}

async function sendViaSmtp({ email, name, verificationUrl }) {
  const { subject, text, html } = verificationContent({ name, verificationUrl });
  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject,
    text,
    html,
  });
  return { sent: true, provider: "smtp" };
}

async function sendViaResend({ email, name, verificationUrl }) {
  const { subject, text, html } = verificationContent({ name, verificationUrl });
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [email],
      subject,
      text,
      html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Verification email failed (${response.status}): ${detail.slice(0, 200)}`);
  }
  return { sent: true, provider: "resend" };
}

async function sendVerificationEmail({ email, name, verificationUrl }) {
  const provider = emailProvider();
  if (!provider) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[dev] Email verification link for ${email}: ${verificationUrl}`);
    }
    return { sent: false, reason: "email-not-configured" };
  }

  if (provider === "brevo-api") return sendViaBrevoApi({ email, name, verificationUrl });
  if (provider === "smtp") return sendViaSmtp({ email, name, verificationUrl });
  return sendViaResend({ email, name, verificationUrl });
}

module.exports = {
  emailConfigured,
  emailProvider,
  normalizeEmail,
  sendVerificationEmail,
  validateEmailDeliverability,
};
