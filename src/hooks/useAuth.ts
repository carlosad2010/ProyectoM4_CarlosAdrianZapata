// src/hooks/useAuth.ts
import { useContext } from "react";
import { AuthContext, type AuthContextValue } from "../features/auth/AuthContext";

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
