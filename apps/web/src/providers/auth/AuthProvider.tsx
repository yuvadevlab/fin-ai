"use client";

import React, { useCallback, useEffect, useState, useMemo } from "react";
import { DevLabAuthProvider } from "@yuva-devlab/auth-client";
import { StorageKey, AuthPrompt } from "@fin-ai/shared-types";
import { APP_ID, DEVLAB_PORTAL_WEB_URL, DEVLAB_PORTAL_API_URL, DEVLAB_PORTAL_ROUTES } from "@/lib";
import { AuthContext, type AuthContextValue, type AuthUser } from "./auth-context";

export interface AuthProviderProps {
  initialToken?: string | null;
  children: React.ReactNode;
}

/**
 * Authentication context provider wrapping both legacy token state and the
 * centralized DevLab platform auth provider with platform kill-switch support.
 */
function parseJwtPayload(jwt: string): Record<string, unknown> | null {
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function isJwtExpired(jwt: string): boolean {
  const payload = parseJwtPayload(jwt);
  if (!payload || typeof payload.exp !== "number") return false;
  return payload.exp * 1000 <= Date.now();
}

function readCookieToken(): string | null {
  if (typeof document === "undefined") return null;
  const cookieRegex = new RegExp(
    `(?:^|;\\s*)(?:${StorageKey.TOKEN}|${StorageKey.DEVLAB_ACCESS_TOKEN})=([^;]+)`,
  );
  const match = document.cookie.match(cookieRegex);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function extractUserFromToken(activeToken: string): AuthUser | null {
  const payload = parseJwtPayload(activeToken);
  if (!payload || typeof payload.email !== "string") return null;
  return {
    id: String(payload.sub || payload.id || ""),
    email: payload.email,
    name: typeof payload.name === "string" ? payload.name : payload.email.split("@")[0],
  };
}

export function AuthProvider({ initialToken = null, children }: AuthProviderProps) {
  // Always match SSR initial state so hydration never flickers between Sign In and Open Dashboard
  const validInitialToken = initialToken && !isJwtExpired(initialToken) ? initialToken : null;
  const [token, setToken] = useState<string | null>(validInitialToken);
  const [user, setUser] = useState<AuthUser | null>(
    validInitialToken ? extractUserFromToken(validInitialToken) : null,
  );

  useEffect(() => {
    if (validInitialToken) {
      localStorage.setItem(StorageKey.TOKEN, validInitialToken);
      localStorage.setItem(StorageKey.DEVLAB_ACCESS_TOKEN, validInitialToken);
      const parsedUser = extractUserFromToken(validInitialToken);
      if (parsedUser) {
        localStorage.setItem(StorageKey.USER, JSON.stringify(parsedUser));
      }
      return;
    }

    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const storedToken =
        localStorage.getItem(StorageKey.TOKEN) ||
        localStorage.getItem(StorageKey.DEVLAB_ACCESS_TOKEN) ||
        localStorage.getItem(StorageKey.DEVLAB_AUTH_TOKEN) ||
        readCookieToken();

      if (!storedToken || isJwtExpired(storedToken)) {
        localStorage.removeItem(StorageKey.TOKEN);
        localStorage.removeItem(StorageKey.DEVLAB_ACCESS_TOKEN);
        localStorage.removeItem(StorageKey.DEVLAB_AUTH_TOKEN);
        setToken(null);
        setUser(null);
        return;
      }

      localStorage.setItem(StorageKey.TOKEN, storedToken);
      localStorage.setItem(StorageKey.DEVLAB_ACCESS_TOKEN, storedToken);
      setToken(storedToken);

      const storedUser =
        localStorage.getItem(StorageKey.USER) || localStorage.getItem(StorageKey.DEVLAB_AUTH_USER);
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          return;
        } catch {
          // Fall through to JWT extraction
        }
      }

      const extracted = extractUserFromToken(storedToken);
      if (extracted) {
        localStorage.setItem(StorageKey.USER, JSON.stringify(extracted));
        setUser(extracted);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [validInitialToken]);

  const logout = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(StorageKey.TOKEN);
      localStorage.removeItem(StorageKey.USER);
      localStorage.removeItem(StorageKey.DEVLAB_ACCESS_TOKEN);
      localStorage.removeItem(StorageKey.DEVLAB_AUTH_TOKEN);
      localStorage.removeItem(StorageKey.DEVLAB_AUTH_USER);
      localStorage.removeItem(StorageKey.WORKSPACE_ID);
      document.cookie = `${StorageKey.TOKEN}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      document.cookie = `${StorageKey.DEVLAB_ACCESS_TOKEN}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      document.cookie = `${StorageKey.WORKSPACE_ID}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      setToken(null);
      setUser(null);
      window.location.href = DEVLAB_PORTAL_ROUTES.LOGIN({
        redirectUrl: `${window.location.origin}/dashboard`,
        prompt: AuthPrompt.LOGIN,
      });
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      logout,
    }),
    [token, user, logout],
  );

  return (
    <DevLabAuthProvider
      appId={APP_ID}
      portalUrl={DEVLAB_PORTAL_WEB_URL}
      gatewayUrl={DEVLAB_PORTAL_API_URL}
    >
      <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    </DevLabAuthProvider>
  );
}
