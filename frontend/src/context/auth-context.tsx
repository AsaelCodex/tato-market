import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { authApi, decodeJwtRole, type AuthUser } from "@/lib/api";

const AUTH_STORAGE_KEY = "mercado-nexo-auth-v1";

interface StoredAuth {
  user: AuthUser;
  token: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  login: (credentials: { email: string; password: string }) => Promise<AuthUser>;
  register: (payload: { nombre: string; email: string; password: string }) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredAuth(): StoredAuth | null {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAuth>;
    if (!parsed.token || !parsed.user?.id || !parsed.user?.email || !parsed.user?.nombre) {
      return null;
    }
    return {
      token: parsed.token,
      user: {
        id: parsed.user.id,
        nombre: parsed.user.nombre,
        email: parsed.user.email,
        rol: decodeJwtRole(parsed.token),
      },
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<StoredAuth | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    setAuth(readStoredAuth());
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    if (auth) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [auth, isReady]);

  const value = useMemo<AuthContextValue>(() => {
    const login = async (credentials: { email: string; password: string }) => {
      const response = await authApi.login(credentials);
      const user: AuthUser = {
        id: response.usuario.id,
        nombre: response.usuario.nombre,
        email: response.usuario.email,
        rol: decodeJwtRole(response.token),
      };
      setAuth({ user, token: response.token });
      return user;
    };

    const register = async (payload: { nombre: string; email: string; password: string }) => {
      await authApi.register(payload);
      return login({ email: payload.email, password: payload.password });
    };

    const logout = () => {
      setAuth(null);
    };

    return {
      user: auth?.user ?? null,
      token: auth?.token ?? null,
      isAuthenticated: Boolean(auth?.token),
      isAdmin: auth?.user.rol === "admin",
      isAuthModalOpen,
      setAuthModalOpen,
      login,
      register,
      logout,
    };
  }, [auth, isAuthModalOpen]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
