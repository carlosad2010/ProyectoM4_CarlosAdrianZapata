// @vitest-environment node
import { FirebaseError } from 'firebase/app'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getAuthErrorMessage } from '../src/services/authService'

vi.mock('../src/services/firebase', () => ({ auth: {} }))

afterEach(() => {
  vi.restoreAllMocks()
})

describe('getAuthErrorMessage', () => {
  it.each([
    ['auth/email-already-in-use', 'Ese correo ya tiene una cuenta.'],
    ['auth/operation-not-allowed', 'Este método de acceso no está habilitado en Firebase.'],
  ])('traduce %s', (code, message) => {
    expect(getAuthErrorMessage(new FirebaseError(code, 'x'))).toBe(message)
  })

  it('registra el código si no tiene traducción', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(getAuthErrorMessage(new FirebaseError('auth/raro', 'x'))).toMatch(/Ocurrió un error al autenticar/)
    expect(log).toHaveBeenCalledWith(expect.any(String), 'auth/raro')
  })

  it('maneja errores que no son de Firebase', () => {
    expect(getAuthErrorMessage(new Error('x'))).toBe('Ocurrió un error inesperado.')
  })
})
