import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { AuthContextType, LoginCredentials, RegisterCredentials, User } from "../types";

const AUTH_TOKEN_KEY = "fm_auth_token";
const AUTH_USER_KEY = "fm_auth_user";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

// Create context with a placeholder default. Real values provided by AuthProvider.
const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

/**
 * AuthProvider - provides auth state, login/register/logout helpers.
 * Uses localStorage to persist token and user between refreshes.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem(AUTH_USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(AUTH_TOKEN_KEY));
    } catch {
      return false;
    }
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const mapBackendUser = (backendUser: any): User => ({
    id: String(backendUser.id),
    fullName: backendUser.name ?? backendUser.fullName ?? backendUser.email,
    email: backendUser.email,
    phone: backendUser.phone ?? undefined,
    avatarUrl: backendUser.avatar ?? backendUser.avatarUrl ?? undefined,
    role: backendUser.role,
    isActive: backendUser.status ? backendUser.status === "active" : Boolean(backendUser.isActive),
    createdAt: backendUser.created_at ?? backendUser.createdAt ?? new Date().toISOString(),
    updatedAt: backendUser.updated_at ?? backendUser.updatedAt,
  });

  const persistSession = (token: string, backendUser: any) => {
    saveToken(token);
    setUser(mapBackendUser(backendUser));
  };

  // Persist user to localStorage when it changes
  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
      else localStorage.removeItem(AUTH_USER_KEY);
    } catch {
      // ignore storage errors
    }
  }, [user]);

  // Helper: store token
  const saveToken = (token: string | null) => {
    try {
      if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
      else localStorage.removeItem(AUTH_TOKEN_KEY);
      setIsAuthenticated(Boolean(token));
    } catch {
      // ignore
    }
  };

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      const token = data.data?.accessToken ?? data.accessToken;
      const backendUser = data.data?.user ?? data.user;

      if (!token || !backendUser) {
        throw new Error("Invalid login response from server");
      }

      persistSession(token, backendUser);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (credentials: RegisterCredentials) => {
    setIsLoading(true);
    try {
      if (credentials.password !== credentials.confirmPassword) {
        return Promise.reject(new Error("Passwords do not match"));
      }

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: credentials.fullName,
          email: credentials.email,
          password: credentials.password,
          phone: credentials.phone || undefined,
          role: credentials.role,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      const token = data.data?.accessToken ?? data.accessToken;
      const backendUser = data.data?.user ?? data.user;

      if (token && backendUser) {
        persistSession(token, backendUser);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    saveToken(null);
    setUser(null);
  };

  const value: AuthContextType = {
    user: user as any,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    setUser: (u) => setUser(u),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access auth context. Throws if used outside provider.
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

/**
 * ProtectedRoute component for React Router.
 * - If not authenticated, redirects to /login
 * - If requiredRole is provided and user role doesn't match, redirects to /unauthorized
 */
export function ProtectedRoute({
  children,
  requiredRole,
}: {
  children: React.ReactElement;
  requiredRole?: "buyer" | "seller" | "admin";
}) {
  const auth = useAuth();
  const location = useLocation();

  if (auth.isLoading) return null; // or a spinner

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && auth.user && auth.user.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

export default AuthContext;
