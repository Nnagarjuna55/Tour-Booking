// src/hooks/useAuth.tsx
import { createContext, useContext, useEffect, useState } from "react";
import { http } from "../lib/http";

type User = { _id: string; name: string; email: string; role: "user" | "admin" };

const Ctx = createContext<{
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User | null>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}>({
  user: null,
  loading: true,
  login: async () => null,
  register: async () => false,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    http.get("/auth/me")
      .then(res => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    try {
      await http.post("/auth/login", { email, password });
      const me = await http.get("/auth/me");
      setUser(me.data);
      return me.data as User;
    } catch {
      return null;
    }
  }

  async function register(name: string, email: string, password: string) {
    try {
      await http.post("/auth/register", { name, email, password });
      return true;
    } catch {
      return false;
    }
  }

  async function logout() {
    await http.post("/auth/logout");
    setUser(null);
  }

  return (
    <Ctx.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  return useContext(Ctx);
}
