import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  ChevronDownIcon,
  CodeBracketIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { FaGithub } from "react-icons/fa";
import AuthModal from "../Utils/AuthModal";
import { UserContext } from "../Context/UserContext";
import { OPEN_LOGIN_EVENT } from "../Utils/api";

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "CT";
}

export default function Navbar() {
  const { user, authLoading, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [returnTo, setReturnTo] = useState("/editor");
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const openAuth = useCallback((mode = "login", nextReturnTo = "/editor") => {
    setAuthMode(mode);
    setReturnTo(nextReturnTo);
    setAuthOpen(true);
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onOpenLogin = (event) => openAuth("login", event.detail?.returnTo || "/editor");
    const onClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener(OPEN_LOGIN_EVENT, onOpenLogin);
    document.addEventListener("mousedown", onClickOutside);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener(OPEN_LOGIN_EVENT, onOpenLogin);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [openAuth]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const authError = params.get("auth_error");
    if (authError) {
      toast.error(authError);
      params.delete("auth_error");
      navigate(
        { pathname: location.pathname, search: params.toString() ? `?${params}` : "" },
        { replace: true }
      );
    }
  }, [location.pathname, location.search, navigate]);

  const startCoding = () => {
    setMenuOpen(false);
    if (authLoading) return;
    if (user) navigate("/editor");
    else openAuth("login", "/editor");
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    setMenuOpen(false);
    await logout();
    toast.success("Signed out.");
    navigate("/");
  };

  const profileMenu = user && (
    <div className="relative" ref={profileRef}>
      <button
        type="button"
        onClick={() => setProfileOpen((value) => !value)}
        className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950/70 py-1 pl-1 pr-2.5 text-sm text-white transition hover:border-slate-500"
        aria-haspopup="menu"
        aria-expanded={profileOpen}
      >
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt="" className="h-7 w-7 rounded-full object-cover" />
        ) : (
          <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-600 text-xs font-bold">
            {initials(user.name)}
          </span>
        )}
        <span className="max-w-28 truncate font-medium">{user.name}</span>
        <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {profileOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-800 bg-[#0d1117] shadow-2xl">
          <div className="border-b border-slate-800 px-4 py-3">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-slate-400">{user.email}</p>
            {user.leetcodeUsername && (
              <p className="mt-1 text-xs text-emerald-300">
                LeetCode: {user.leetcodeUsername}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setProfileOpen(false);
              navigate("/editor");
            }}
            className="block w-full px-4 py-2.5 text-left text-sm text-slate-200 transition hover:bg-slate-800"
          >
            Open workspace
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-200 transition hover:bg-red-950/50"
          >
            <ArrowRightOnRectangleIcon className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <nav
        className={`fixed inset-x-0 top-0 z-50 h-[60px] border-b transition ${
          scrolled
            ? "border-slate-800/80 bg-black/80 backdrop-blur-md"
            : "border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <CodeBracketIcon className="h-5 w-5" />
            </span>
            Code<span className="text-emerald-400">Together</span>
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={startCoding}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 hover:text-white"
            >
              Workspace
            </button>
            <Link
              to="/blog"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 hover:text-white"
            >
              Blog
            </Link>
            <Link
              to="/analytics"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 hover:text-white"
            >
              Analytics
            </Link>
            <a
              href="https://github.com/yash29032005/CodeTogether"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 hover:text-white"
            >
              <FaGithub className="h-4 w-4" /> GitHub
            </a>
            {authLoading ? (
              <span className="h-9 w-24 animate-pulse rounded-full bg-slate-800" />
            ) : user ? (
              profileMenu
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuth("login")}
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => openAuth("register")}
                  className="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
                >
                  Create account
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className="rounded-lg p-2 text-white hover:bg-slate-800 md:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-b border-slate-800 bg-black/95 px-4 py-3 backdrop-blur-md md:hidden">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={startCoding}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-white hover:bg-slate-800"
              >
                Workspace
              </button>
              <a
                href="https://github.com/yash29032005/CodeTogether"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                GitHub
              </a>
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
                    ) : (
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                        {initials(user.name)}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-white">{user.name}</span>
                      <span className="block truncate text-xs text-slate-400">{user.email}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-200 hover:bg-red-950/50"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openAuth("login")}
                    className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-white hover:bg-slate-800"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuth("register")}
                    className="rounded-lg bg-emerald-600 px-3 py-2.5 text-left text-sm font-semibold text-white"
                  >
                    Create account
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      <AuthModal
        open={authOpen}
        mode={authMode}
        setMode={setAuthMode}
        onClose={() => setAuthOpen(false)}
        returnTo={returnTo}
      />
    </>
  );
}
