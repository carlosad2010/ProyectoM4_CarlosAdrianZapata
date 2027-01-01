import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TodoForm } from '../src/features/tasks/TodoForm'

describe('TodoForm', () => {
  it.each(['', '   '])('no envía con el título vacío (%j)', async (title) => {
    const onSubmit = vi.fn()
    render(<TodoForm onSubmit={onSubmit} />)
    if (title) await userEvent.type(screen.getByLabelText('Título'), title)
    await userEvent.click(screen.getByRole('button', { name: 'Agregar tarea' }))

    expect(screen.getByText('El título es obligatorio.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('envía los datos sin espacios sobrantes y se vacía', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true)
    render(<TodoForm onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Título'), '  Comprar café ')
    await userEvent.type(screen.getByLabelText('Descripción'), 'Molido')
    await userEvent.click(screen.getByRole('button', { name: 'Agregar tarea' }))

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ title: 'Comprar café', description: 'Molido' })
    expect(screen.getByLabelText('Título')).toHaveValue('')
  })

  it('conserva lo escrito si no se pudo guardar', async () => {
    render(<TodoForm onSubmit={vi.fn().mockResolvedValue(false)} />)
    await userEvent.type(screen.getByLabelText('Título'), 'Leer')
    await userEvent.click(screen.getByRole('button', { name: 'Agregar tarea' }))

    expect(screen.getByLabelText('Título')).toHaveValue('Leer')
  })
})
