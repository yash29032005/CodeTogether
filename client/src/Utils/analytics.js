import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { apiUrl } from "./api";

// First-party, privacy-conscious analytics. The visitor id is a random value
// kept in localStorage; the server stores only a salted hash of it. No IP
// address, no query strings, no cross-site tracking. Do Not Track is honored.

const VISITOR_KEY = "codetogether-visitor-id";
const SESSION_KEY = "codetogether-session-id";
const HEARTBEAT_MS = 30000;

function randomId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random()
    .toString(36)
    .slice(2)}`;
}

function storedId(storage, key) {
  try {
    let value = storage.getItem(key);
    if (!value) {
      value = randomId();
      storage.setItem(key, value);
    }
    return value;
  } catch {
    return randomId();
  }
}

function trackingAllowed() {
  return navigator.doNotTrack !== "1" && window.doNotTrack !== "1";
}

function send(payload) {
  const body = JSON.stringify(payload);
  const url = apiUrl("/api/analytics/collect");
  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) return;
    }
  } catch {
    // Fall through to fetch.
  }
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    credentials: "include",
    keepalive: true,
  }).catch(() => {});
}

export function useAnalytics() {
  const location = useLocation();
  const visibleSince = useRef(Date.now());
  const pathRef = useRef(location.pathname);

  useEffect(() => {
    if (!trackingAllowed()) return undefined;

    const visitorId = storedId(window.localStorage, VISITOR_KEY);
    const sessionId = storedId(window.sessionStorage, SESSION_KEY);
    const device = window.matchMedia("(max-width: 767px)").matches
      ? "mobile"
      : "desktop";

    const base = () => ({
      visitorId,
      sessionId,
      path: pathRef.current,
      referrer: document.referrer || "",
      device,
    });

    const flushHeartbeat = () => {
      const seconds = Math.round((Date.now() - visibleSince.current) / 1000);
      visibleSince.current = Date.now();
      if (seconds > 0) {
        send({ ...base(), type: "heartbeat", durationSeconds: seconds });
      }
    };

    send({ ...base(), type: "pageview" });
    visibleSince.current = Date.now();

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") flushHeartbeat();
    }, HEARTBEAT_MS);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushHeartbeat();
      else visibleSince.current = Date.now();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flushHeartbeat);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flushHeartbeat);
    };
    // Re-run on route change to record a pageview per page.
  }, [location.pathname]);

  useEffect(() => {
    pathRef.current = location.pathname;
  }, [location.pathname]);
}
