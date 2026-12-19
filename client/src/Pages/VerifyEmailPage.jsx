import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircleIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { UserContext } from "../Context/UserContext";
import { apiFetch } from "../Utils/api";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const { setUser } = useContext(UserContext);
  const [state, setState] = useState({ status: "loading", message: "Verifying your email…" });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    // New flow: the email link verifies on the backend first, then lands
    // here with ?status=success|error. Signal the original tab and close.
    const status = searchParams.get("status");
    if (status === "success" || status === "error") {
      if (status === "success") {
        try {
          localStorage.setItem(
            "codetogether-email-verified",
            JSON.stringify({ email: searchParams.get("email") || "", at: Date.now() })
          );
        } catch {
          // Polling in the original tab still covers it.
        }
        setState({
          status: "success",
          message:
            "Your email is verified. This tab will close now — go back to the tab where you signed up.",
        });
        window.setTimeout(() => window.close(), 1400);
      } else {
        setState({
          status: "error",
          message:
            "This verification link is invalid or has expired. Request a new one from the sign-in tab, and use the link in the most recent email — older links stop working.",
        });
      }
      return;
    }

    const token = searchParams.get("token") || "";
    apiFetch("/api/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    })
      .then((data) => {
        setUser(data.user);
        // Tell the original tab (same browser) verification finished so it
        // can show "verified" without the user hunting for it.
        try {
          localStorage.setItem(
            "codetogether-email-verified",
            JSON.stringify({ email: data.user?.email || "", at: Date.now() })
          );
        } catch {
          // Storage can be unavailable in some private modes; polling in the
          // original tab still covers it.
        }
        setState({
          status: "success",
          message:
            "Your email is verified. This tab will close now — go back to the tab where you signed up.",
        });
        // Browsers only allow script-closing tabs they opened, so this may
        // not close an email-link tab; the fallback message/button below
        // covers that case. We deliberately do not redirect into the app
        // from here.
        window.setTimeout(() => window.close(), 1400);
      })
      .catch((error) =>
        setState({
          status: "error",
          message: `${error.message} If you requested a newer verification email, use the link in the most recent one — older links stop working.`,
        })
      );
  }, [searchParams, setUser]);

  return (
    <main className="grid min-h-screen place-items-center bg-[#07090d] px-4 text-white">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0d1117] p-8 text-center shadow-2xl">
        {state.status === "success" ? (
          <CheckCircleIcon className="mx-auto h-12 w-12 text-emerald-400" />
        ) : state.status === "error" ? (
          <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-amber-300" />
        ) : (
          <span className="mx-auto block h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-400" />
        )}
        <h1 className="mt-5 text-xl font-semibold">
          {state.status === "success"
            ? "Email verified"
            : state.status === "error"
              ? "Verification failed"
              : "Verifying email"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">{state.message}</p>
        {state.status === "success" && (
          <div className="mt-6 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => window.close()}
              className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Close this tab
            </button>
            <Link
              to="/editor"
              className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Open workspace here instead
            </Link>
          </div>
        )}
        {state.status === "error" && (
          <Link
            to="/"
            className="mt-6 inline-block rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            Back to CodeTogether
          </Link>
        )}
      </section>
    </main>
  );
}
