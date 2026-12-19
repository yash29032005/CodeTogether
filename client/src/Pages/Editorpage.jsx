import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CodeBracketIcon } from "@heroicons/react/24/outline";
import { UserContext } from "../Context/UserContext";
import AuthModal from "../Utils/AuthModal";
import WorkspacePage from "./WorkspacePage";

export default function EditorPage() {
  const { user, setUser, authLoading, logout } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState("login");
  const returnTo = `${location.pathname}${location.search}`;

  useEffect(() => {
    if (!authLoading && user && location.search.includes("roomId=")) {
      const params = new URLSearchParams(location.search);
      const room = params.get("roomId");
      params.delete("roomId");
      params.delete("username");
      if (room) params.set("room", room);
      navigate(`/editor?${params.toString()}`, { replace: true });
    }
  }, [authLoading, location.search, navigate, user]);

  if (authLoading) {
    return (
      <main className="grid h-dvh place-items-center bg-[#07090d] text-white">
        <div className="text-center">
          <span className="mx-auto block h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-400" />
          <p className="mt-4 text-sm text-slate-400">Restoring your session…</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#07090d] px-4 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(16,185,129,0.16),transparent_42%)]" />
        <section className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0d1117]/95 p-8 text-center shadow-2xl">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400">
            <CodeBracketIcon className="h-7 w-7" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold">Sign in to open your workspace</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            Your problems, notes, code, sketches, LeetCode status, and revision
            progress are saved to your account.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => setAuthMode("login")}
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("register")}
              className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Create account
            </button>
          </div>
          <Link to="/" className="mt-5 inline-block text-sm text-slate-400 hover:text-white">
            Back to home
          </Link>
        </section>
        <AuthModal
          open
          mode={authMode}
          setMode={setAuthMode}
          onClose={() => navigate("/")}
          returnTo={returnTo}
        />
      </main>
    );
  }

  return <WorkspacePage key={user.id} user={user} setUser={setUser} logout={logout} />;
}
