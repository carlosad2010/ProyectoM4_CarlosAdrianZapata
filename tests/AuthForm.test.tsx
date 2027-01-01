import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FirebaseError } from 'firebase/app'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LoginPage } from '../src/pages/LoginPage'

const { signIn } = vi.hoisted(() => ({ signIn: vi.fn() }))
vi.mock('../src/services/firebase', () => ({ auth: {}, db: {} }))
vi.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: signIn,
  createUserWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
  signOut: vi.fn(),
  GoogleAuthProvider: class {},
}))

async function submit(email: string, password: string) {
  render(<MemoryRouter><LoginPage /></MemoryRouter>)
  await userEvent.type(screen.getByLabelText('Correo'), email)
  await userEvent.type(screen.getByLabelText('Contraseña'), password)
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

beforeEach(() => {
  signIn.mockReset() // con llaves: si se retorna el mock, Vitest lo ejecuta como limpieza
})

describe('LoginPage', () => {
  it('no llama a Firebase con datos inválidos', async () => {
    await submit('no-es-correo', '123')
    expect(screen.getByText('Escribe un correo válido.')).toBeInTheDocument()
    expect(signIn).not.toHaveBeenCalled()
  })

  it('traduce el error de credenciales de Firebase', async () => {
    signIn.mockRejectedValue(new FirebaseError('auth/invalid-credential', 'x'))
    await submit('ana@example.com', 'secreta1')
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.')
  })

  it('quita el error de un campo cuando el usuario lo corrige', async () => {
    await submit('no-es-correo', '123')
    await userEvent.type(screen.getByLabelText('Contraseña'), '456789')

    expect(screen.queryByText(/al menos 6 caracteres/)).not.toBeInTheDocument()
    expect(screen.getByText('Escribe un correo válido.')).toBeInTheDocument()
  })
})
