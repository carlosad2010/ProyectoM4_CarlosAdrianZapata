import { useState, type ReactNode } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getAuthErrorMessage, logout } from '../services/authService'
import { Alert } from './Alert'
import { Button } from './Button'

export function Layout({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [error, setError] = useState<string | null>(null)

  // Al cerrar sesión, ProtectedRoute detecta que no hay usuario y redirige a /login.
  const handleLogout = async () => {
    try {
      await logout()
    } catch (err) {
      setError(getAuthErrorMessage(err))
    }
  }

  return (
    <>
      <header className="header">
        <span className="header__brand">MateCode</span>
        <span className="header__email">{user?.email}</span>
        <Button variant="secondary" onClick={handleLogout}>Cerrar sesión</Button>
      </header>
      <main className="container">
        {error && <Alert kind="error">{error}</Alert>}
        {children}
      </main>
    </>
  )
}
