import React, { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  CodeBracketIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  EyeIcon,
  EyeSlashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { FaGithub, FaGoogle } from "react-icons/fa";
import { UserContext } from "../Context/UserContext";
import { apiBase, apiFetch } from "./api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function AuthModal({
  open,
  mode,
  setMode,
  onClose,
  returnTo = "/editor",
}) {
  const navigate = useNavigate();
  const { providers, setUser } = useContext(UserContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");

  const isRegister = mode === "register";
  const emailValid = useMemo(() => EMAIL_PATTERN.test(email.trim()), [email]);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    setError("");
    setNotice("");
    setNeedsVerification(false);
  }, [mode, open]);

  useEffect(() => {
    if (!open || !needsVerification || !emailValid || verifiedEmail) return undefined;
    const target = email.trim().toLowerCase();
    let stopped = false;

    const check = async () => {
      try {
        const data = await apiFetch(
          `/api/auth/verification-status?email=${encodeURIComponent(target)}`
        );
        if (!stopped && data.verified) {
          setVerifiedEmail(target);
          setNeedsVerification(false);
          setError("");
          setNotice("");
          toast.success("Email verified. Sign in to continue.");
        }
      } catch {
        // Keep polling; a transient failure should not break signup.
      }
    };

    const onStorage = (event) => {
      if (event.key === "codetogether-email-verified") check();
    };
    window.addEventListener("storage", onStorage);
    const timer = window.setInterval(check, 3000);
    check();
    return () => {
      stopped = true;
      window.removeEventListener("storage", onStorage);
      window.clearInterval(timer);
    };
  }, [open, needsVerification, emailValid, email, verifiedEmail]);

  if (!open) return null;

  const oauthUrl = (provider) => {
    const base = apiBase();
    const path = `/api/auth/${provider}?returnTo=${encodeURIComponent(returnTo)}`;
    return base ? `${base}${path}` : path;
  };

  const startOAuth = (provider) => {
    if (!providers[provider]) {
      setError(
        `${provider === "google" ? "Google" : "GitHub"} sign-in needs its OAuth keys configured on the server.`
      );
      return;
    }
    window.location.assign(oauthUrl(provider));
  };

  const resendVerification = async () => {
    if (!emailValid) {
      setError("Enter the email you registered with.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data = await apiFetch("/api/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      setNotice(data.message);
      if (data.verificationUrl) {
        setNotice("Email delivery is not configured locally. Use the development verification link below.");
        setNeedsVerification(data.verificationUrl);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!emailValid) {
      setError("Enter a valid email address.");
      return;
    }
    if (isRegister && name.trim().length < 2) {
      setError("Enter your name.");
      return;
    }
    if (password.length < (isRegister ? 8 : 1)) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setBusy(true);
    try {
      if (isRegister) {
        const data = await apiFetch("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
          }),
        });
        setPassword("");
        setNeedsVerification(data.verificationUrl || true);
        setNotice(
          data.emailSent
            ? `We sent a verification link to ${email.trim().toLowerCase()}.`
            : data.message
        );
        toast.success(data.emailSent ? "Verification email sent." : "Account created.");
      } else {
        const data = await apiFetch("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
          }),
        });
        setUser(data.user);
        setPassword("");
        onClose();
        toast.success("Signed in.");
        navigate(returnTo || "/editor");
      }
    } catch (err) {
      setError(err.message);
      if (err.code === "EMAIL_NOT_VERIFIED") setNeedsVerification(true);
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={isRegister ? "Create account" : "Sign in"}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0d1117] p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400">
                <CodeBracketIcon className="h-5 w-5" />
              </span>
              CodeTogether
            </div>
            <h2 className="mt-4 text-xl font-semibold text-white">
              {isRegister ? "Create your account" : "Welcome back"}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {isRegister
                ? "Save your problems, notes, code, and revision progress."
                : "Sign in to continue where you left off."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => startOAuth("google")}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-medium text-white transition hover:border-slate-500 hover:bg-slate-800"
          >
            <FaGoogle className="h-4 w-4" /> Google
          </button>
          <button
            type="button"
            onClick={() => startOAuth("github")}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-medium text-white transition hover:border-slate-500 hover:bg-slate-800"
          >
            <FaGithub className="h-4 w-4" /> GitHub
          </button>
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
          <span className="h-px flex-1 bg-slate-800" />
          or continue with email
          <span className="h-px flex-1 bg-slate-800" />
        </div>

        {verifiedEmail && (
          <div className="mb-4 rounded-lg border border-emerald-800 bg-emerald-950/50 px-3.5 py-3 text-sm text-emerald-100">
            <div className="flex gap-2">
              <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              <p>
                <span className="font-semibold">Email verified</span> for {verifiedEmail}.
                {isRegister ? " Sign in to open your workspace." : " You can sign in now."}
              </p>
            </div>
            {isRegister && (
              <button
                type="button"
                onClick={() => setMode("login")}
                className="mt-2 font-medium text-emerald-300 underline hover:text-emerald-200"
              >
                Go to sign in
              </button>
            )}
          </div>
        )}

        {notice && (
          <div className="mb-4 rounded-lg border border-emerald-900 bg-emerald-950/40 px-3.5 py-3 text-sm text-emerald-100">
            <div className="flex gap-2">
              <EnvelopeIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{notice}</p>
            </div>
            {typeof needsVerification === "string" && (
              <a
                href={needsVerification}
                className="mt-2 inline-block font-medium text-emerald-300 underline"
              >
                Open development verification link
              </a>
            )}
          </div>
        )}

        {error && (
          <p className="mb-4 rounded-lg border border-red-900/80 bg-red-950/40 px-3.5 py-2.5 text-sm text-red-100">
            {error}
          </p>
        )}

        <form onSubmit={submit} className="space-y-3" noValidate>
          {isRegister && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-300">Name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                placeholder="Your name"
                className={inputClass}
              />
            </label>
          )}

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-300">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              className={inputClass}
            />
            {email && !emailValid && (
              <span className="mt-1 block text-xs text-amber-300">
                This does not look like a valid email address.
              </span>
            )}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-300">Password</span>
            <span className="relative block">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder={isRegister ? "At least 8 characters" : "Your password"}
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-white"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              </button>
            </span>
          </label>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
          >
            {busy
              ? "Please wait…"
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        {needsVerification && (
          <button
            type="button"
            onClick={resendVerification}
            disabled={busy}
            className="mt-3 w-full text-center text-sm font-medium text-emerald-300 hover:text-emerald-200 disabled:opacity-60"
          >
            Resend verification email
          </button>
        )}
        {needsVerification && !verifiedEmail && (
          <p className="mt-2 text-center text-xs text-slate-500">
            Waiting for verification… click the link in your email and this
            tab will update automatically.
          </p>
        )}

        <p className="mt-5 text-center text-sm text-slate-400">
          {isRegister ? "Already have an account?" : "New to CodeTogether?"}{" "}
          <button
            type="button"
            onClick={() => setMode(isRegister ? "login" : "register")}
            className="font-medium text-emerald-300 hover:text-emerald-200"
          >
            {isRegister ? "Sign in" : "Create account"}
          </button>
        </p>
      </div>
    </div>
  );
}
