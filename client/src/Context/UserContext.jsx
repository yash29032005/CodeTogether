/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "../Utils/api";

export const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [providers, setProviders] = useState({
    google: false,
    github: false,
    emailVerification: false,
  });

  const checkAuth = useCallback(async () => {
    try {
      const data = await apiFetch("/api/auth/me");
      setUser(data.user || null);
      return data.user || null;
    } catch {
      // Signed out / API unavailable is not an alert-worthy event on load.
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const loadProviders = useCallback(async () => {
    try {
      const data = await apiFetch("/api/auth/providers");
      setProviders({
        google: Boolean(data.google),
        github: Boolean(data.github),
        emailVerification: Boolean(data.emailVerification),
      });
    } catch {
      setProviders({ google: false, github: false, emailVerification: false });
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    checkAuth();
    loadProviders();
  }, [checkAuth, loadProviders]);

  const value = useMemo(
    () => ({
      user,
      setUser,
      authLoading,
      providers,
      checkAuth,
      loadProviders,
      logout,
      // Kept for older components that expected a users list.
      users: [],
      setUsers: () => {},
    }),
    [user, authLoading, providers, checkAuth, loadProviders, logout]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
