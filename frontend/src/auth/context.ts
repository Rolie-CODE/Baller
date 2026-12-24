import { createContext, useContext } from "react";
import type { RegisterRole, UserOut } from "@/api/types";

export type AuthStatus = "anonymous" | "loading" | "authenticated";

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
  role: RegisterRole;
}

export interface AuthContextValue {
  user: UserOut | null;
  status: AuthStatus;
  login: (usernameOrEmail: string, password: string) => Promise<UserOut>;
  register: (input: RegisterInput) => Promise<UserOut>;
  logout: (opts?: { silent?: boolean }) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
