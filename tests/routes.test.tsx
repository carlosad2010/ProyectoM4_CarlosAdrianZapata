import { render, screen } from '@testing-library/react'
import type { User } from 'firebase/auth'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { useAuth } from '../src/hooks/useAuth'
import { GuestRoute } from '../src/routes/GuestRoute'
import { ProtectedRoute } from '../src/routes/ProtectedRoute'

vi.mock('../src/hooks/useAuth', () => ({ useAuth: vi.fn() }))

const user = { uid: 'u1', email: 'ana@example.com' } as User

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<GuestRoute>Pantalla de login</GuestRoute>} />
        <Route path="/tasks" element={<ProtectedRoute>Tareas privadas</ProtectedRoute>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('rutas', () => {
  it('sin sesión, /tasks redirige a /login', () => {
    vi.mocked(useAuth).mockReturnValue({ user: null, loading: false })
    renderAt('/tasks')
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
  })

  it('con sesión, muestra el contenido privado', () => {
    vi.mocked(useAuth).mockReturnValue({ user, loading: false })
    renderAt('/tasks')
    expect(screen.getByText('Tareas privadas')).toBeInTheDocument()
  })

  it('mientras carga la sesión, no redirige ni muestra contenido', () => {
    vi.mocked(useAuth).mockReturnValue({ user: null, loading: true })
    renderAt('/tasks')
    expect(screen.getByRole('status')).toHaveTextContent('Cargando')
    expect(screen.queryByText('Pantalla de login')).not.toBeInTheDocument()
  })

  it('con sesión, /login lleva a /tasks', () => {
    vi.mocked(useAuth).mockReturnValue({ user, loading: false })
    renderAt('/login')
    expect(screen.getByText('Tareas privadas')).toBeInTheDocument()
  })
})
