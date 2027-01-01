// Funciones puras: reciben valores y devuelven errores. Los límites coinciden con firestore.rules.
import type { AuthFormValues, FormErrors } from '../types/forms'
import type { TaskInput } from '../types/task'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const TITLE_MAX = 200
export const DESCRIPTION_MAX = 2000

export function validateAuth({ email, password }: AuthFormValues): FormErrors<AuthFormValues> {
  const errors: FormErrors<AuthFormValues> = {}
  if (!EMAIL_RE.test(email.trim())) errors.email = 'Escribe un correo válido.'
  if (password.length < 6) errors.password = 'La contraseña debe tener al menos 6 caracteres.'
  return errors
}

export function validateTask({ title, description }: TaskInput): FormErrors<TaskInput> {
  const errors: FormErrors<TaskInput> = {}
  if (!title.trim()) errors.title = 'El título es obligatorio.'
  else if (title.trim().length > TITLE_MAX) errors.title = `Máximo ${TITLE_MAX} caracteres.`
  if (description.trim().length > DESCRIPTION_MAX) errors.description = `Máximo ${DESCRIPTION_MAX} caracteres.`
  return errors
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0
}
