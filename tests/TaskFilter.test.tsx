import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useTasks } from '../src/hooks/useTasks'
import { TasksPage } from '../src/pages/TasksPage'
import type { Task } from '../src/types/task'

vi.mock('../src/hooks/useTasks', () => ({ useTasks: vi.fn() }))
vi.mock('../src/hooks/useAuth', () => ({ useAuth: () => ({ user: { email: 'ana@example.com' }, loading: false }) }))
vi.mock('../src/services/emailService', () => ({ sendTasksSummary: vi.fn() }))

const task = (id: string, title: string, completed: boolean): Task =>
  ({ id, userId: 'u1', title, description: '', completed, createdAt: 1 })

function renderPage(tasks: Task[]) {
  vi.mocked(useTasks).mockReturnValue({
    tasks, loading: false, error: null,
    addTask: vi.fn(), editTask: vi.fn(), toggleTask: vi.fn(), removeTask: vi.fn(),
  })
  render(<TasksPage />)
}
const filter = (name: string) => userEvent.click(screen.getByRole('button', { name }))

beforeEach(() => {
  vi.mocked(useTasks).mockReset()
})

describe('filtro de tareas', () => {
  it('muestra todas, solo pendientes o solo completadas', async () => {
    renderPage([task('1', 'Comprar café', false), task('2', 'Leer', true)])
    expect(screen.getAllByRole('listitem')).toHaveLength(2)

    await filter('Pendientes')
    expect(screen.getByRole('checkbox', { name: 'Comprar café' })).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: 'Leer' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pendientes' })).toHaveAttribute('aria-pressed', 'true')

    await filter('Completadas')
    expect(screen.getByRole('checkbox', { name: 'Leer' })).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: 'Comprar café' })).not.toBeInTheDocument()

    await filter('Todas')
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('explica cuando el filtro no tiene resultados', async () => {
    renderPage([task('1', 'Comprar café', false)])
    await filter('Completadas')

    expect(screen.getByText('Aún no has completado ninguna tarea.')).toBeInTheDocument()
    expect(screen.getByText('0 de 1 completadas')).toBeInTheDocument()
  })
})
