import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "fleet" | "grid";

export const TEST_CREDENTIALS = {
  fleet: { email: "fleet@greenflow.energy", password: "demo1234" },
  grid: { email: "grid@greenflow.energy", password: "demo1234" },
};

export type User = { email: string; name: string; role: Role };

type AuthCtx = {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (email: string, password: string, name: string, role: Role) => Promise<User>;
  logout: () => void;
};

const Ctx = createContext<AuthCtx | null>(null);
const STORAGE_KEY = "greenflow_auth_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Hydrate from localStorage after mount to avoid SSR mismatch
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const persist = (u: User | null) => {
    setUser(u);
    if (typeof window !== "undefined") {
      if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      else localStorage.removeItem(STORAGE_KEY);
    }
  };

  const login = async (email: string, password: string) => {
    await new Promise((r) => setTimeout(r, 300));
    const e = email.trim().toLowerCase();
    if (e === TEST_CREDENTIALS.fleet.email && password === TEST_CREDENTIALS.fleet.password) {
      const u: User = { email: TEST_CREDENTIALS.fleet.email, name: "Demo Fleet Operator", role: "fleet" };
      persist(u); return u;
    }
    if (e === TEST_CREDENTIALS.grid.email && password === TEST_CREDENTIALS.grid.password) {
      const u: User = { email: TEST_CREDENTIALS.grid.email, name: "Demo Grid Operator", role: "grid" };
      persist(u); return u;
    }
    throw new Error(
      `Invalid credentials. Try ${TEST_CREDENTIALS.fleet.email} or ${TEST_CREDENTIALS.grid.email} (password: demo1234)`,
    );
  };

  const signup = async (email: string, password: string, name: string, role: Role) => {
    await new Promise((r) => setTimeout(r, 300));
    if (!email || password.length < 6) {
      throw new Error("Provide a valid email and a password of at least 6 characters.");
    }
    const u: User = { email, name: name || email.split("@")[0], role };
    persist(u);
    return u;
  };

  const logout = () => persist(null);

  return (
    <Ctx.Provider
      value={{ user, isAuthenticated: !!user, login, signup, logout }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}