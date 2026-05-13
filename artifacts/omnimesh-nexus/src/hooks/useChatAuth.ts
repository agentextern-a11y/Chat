import { useState, useEffect, useCallback } from "react";

export type ChatUser = { id: string; username: string };

interface AuthState {
  user: ChatUser | null;
  token: string | null;
  loading: boolean;
}

export const apiBase = "/api";

export function chatFetch(path: string, token: string | null, init?: RequestInit) {
  return fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
}

export function useChatAuth() {
  const [state, setState] = useState<AuthState>({ user: null, token: null, loading: true });

  useEffect(() => {
    const token = localStorage.getItem("vortex_token");
    const userRaw = localStorage.getItem("vortex_user");
    if (token && userRaw) {
      try {
        const user = JSON.parse(userRaw);
        setState({ user, token, loading: false });
        chatFetch("/chat/me", token).then(r => {
          if (!r.ok) {
            localStorage.removeItem("vortex_token");
            localStorage.removeItem("vortex_user");
            setState({ user: null, token: null, loading: false });
          }
        });
        return;
      } catch {}
    }
    setState({ user: null, token: null, loading: false });
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const r = await chatFetch("/chat/login", null, {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error ?? "Login failed");
    localStorage.setItem("vortex_token", data.token);
    localStorage.setItem("vortex_user", JSON.stringify(data.user));
    setState({ user: data.user, token: data.token, loading: false });
    return data;
  }, []);

  const register = useCallback(async (username: string, password: string) => {
    const r = await chatFetch("/chat/register", null, {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error ?? "Registration failed");
    localStorage.setItem("vortex_token", data.token);
    localStorage.setItem("vortex_user", JSON.stringify(data.user));
    setState({ user: data.user, token: data.token, loading: false });
    return data;
  }, []);

  const logout = useCallback(async () => {
    const token = localStorage.getItem("vortex_token");
    if (token) {
      await chatFetch("/chat/logout", token, { method: "POST" }).catch(() => {});
    }
    localStorage.removeItem("vortex_token");
    localStorage.removeItem("vortex_user");
    setState({ user: null, token: null, loading: false });
  }, []);

  const deepFreeze = useCallback(async () => {
    const token = localStorage.getItem("vortex_token");
    if (token) {
      await chatFetch("/chat/sos", token, { method: "POST" }).catch(() => {});
    }
    localStorage.removeItem("vortex_token");
    localStorage.removeItem("vortex_user");
    setState({ user: null, token: null, loading: false });
  }, []);

  return { ...state, login, register, logout, deepFreeze };
}
