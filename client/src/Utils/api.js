export const apiBase = () =>
  String(import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export function apiUrl(path) {
  const base = apiBase();
  return base ? `${base}${path}` : path;
}

export async function apiFetch(path, options = {}) {
  const response = await fetch(apiUrl(path), {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Something went wrong. Try again.");
    error.status = response.status;
    error.code = data.code;
    error.data = data;
    throw error;
  }
  return data;
}

export const OPEN_LOGIN_EVENT = "codetogether:open-login";

export function openLogin(returnTo = "/editor") {
  window.dispatchEvent(
    new CustomEvent(OPEN_LOGIN_EVENT, { detail: { returnTo } })
  );
}
