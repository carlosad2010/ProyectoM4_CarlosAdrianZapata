// Inverso de ProtectedRoute: con sesión iniciada, /login y /register llevan a /tasks.
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) return <p role="status">Cargando…</p>
  if (user) return <Navigate to="/tasks" replace />
  return <>{children}</>
}
