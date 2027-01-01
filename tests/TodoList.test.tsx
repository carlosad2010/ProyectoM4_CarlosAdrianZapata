import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TodoList } from '../src/features/tasks/TodoList'
import type { Task } from '../src/types/task'

const tasks: Task[] = [
  { id: '1', userId: 'u1', title: 'Comprar café', description: 'Molido', completed: false, createdAt: 2 },
  { id: '2', userId: 'u1', title: 'Leer', description: '', completed: true, createdAt: 1 },
]
const actions = { onToggle: vi.fn(), onEdit: vi.fn(), onRemove: vi.fn() }

beforeEach(() => Object.values(actions).forEach((fn) => fn.mockReset().mockResolvedValue(true)))

describe('TodoList', () => {
  it('muestra el estado vacío', () => {
    render(<TodoList tasks={[]} {...actions} />)
    expect(screen.getByText(/aún no tienes tareas/i)).toBeInTheDocument()
  })

  it('muestra las tareas y cuáles están completadas', () => {
    render(<TodoList tasks={tasks} {...actions} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('checkbox', { name: 'Comprar café' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Leer' })).toBeChecked()
  })

  it('completa y elimina la tarea correcta', async () => {
    render(<TodoList tasks={tasks} {...actions} />)
    await userEvent.click(screen.getByRole('checkbox', { name: 'Comprar café' }))
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar Leer' }))
    expect(actions.onToggle).toHaveBeenCalledWith(tasks[0])
    expect(actions.onRemove).toHaveBeenCalledWith('2')
  })

  it('edita una tarea y vuelve a la vista normal', async () => {
    render(<TodoList tasks={tasks} {...actions} />)
    await userEvent.click(screen.getByRole('button', { name: 'Editar Comprar café' }))
    const title = screen.getByLabelText('Título')
    await userEvent.clear(title)
    await userEvent.type(title, 'Comprar té')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(actions.onEdit).toHaveBeenCalledWith('1', { title: 'Comprar té', description: 'Molido' })
    expect(screen.queryByLabelText('Título')).not.toBeInTheDocument()
  })
})
