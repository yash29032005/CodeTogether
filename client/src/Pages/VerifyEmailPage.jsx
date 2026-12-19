import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircleIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { UserContext } from "../Context/UserContext";
import { apiFetch } from "../Utils/api";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setUser } = useContext(UserContext);
  const [state, setState] = useState({ status: "loading", message: "Verifying your email…" });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = searchParams.get("token") || "";
    apiFetch("/api/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    })
      .then((data) => {
        setUser(data.user);
        setState({ status: "success", message: data.message });
        window.setTimeout(() => navigate("/editor", { replace: true }), 900);
      })
      .catch((error) => setState({ status: "error", message: error.message }));
  }, [navigate, searchParams, setUser]);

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
