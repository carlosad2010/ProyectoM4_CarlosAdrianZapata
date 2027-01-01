// src/features/auth/AuthContext.tsx
// Escucha la sesión con onAuthStateChanged (patrón Observer) y la comparte con toda la app.
import { createContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "../../services/firebase";

export interface AuthContextValue {
  user: User | null;
  loading: boolean; // true mientras Firebase aún no sabe si hay sesión
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe; // se cancela al desmontar
  }, []);

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>;
}
