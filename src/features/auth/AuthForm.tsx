// Formulario compartido por login y registro: solo cambian los textos y la acción.
import { useState, type FormEvent, type ReactNode } from 'react'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import { getAuthErrorMessage, loginWithGoogle } from '../../services/authService'
import type { AuthFormValues, FormErrors } from '../../types/forms'
import { hasErrors, validateAuth } from '../../utils/validation'

interface AuthFormProps {
  title: string
  submitLabel: string
  passwordAutoComplete: 'current-password' | 'new-password'
  onSubmit: (values: AuthFormValues) => Promise<unknown>
  footer: ReactNode
}

export function AuthForm({ title, submitLabel, passwordAutoComplete, onSubmit, footer }: AuthFormProps) {
  const [values, setValues] = useState<AuthFormValues>({ email: '', password: '' })
  const [errors, setErrors] = useState<FormErrors<AuthFormValues>>({})
  const [authError, setAuthError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const run = async (action: () => Promise<unknown>) => {
    setAuthError(null)
    setSubmitting(true)
    try {
      await action() // si sale bien, GuestRoute redirige a /tasks
    } catch (err) {
      setAuthError(getAuthErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  // Al corregir un campo se borra su error; se vuelve a validar al enviar
  const setField = (field: keyof AuthFormValues, value: string) => {
    setValues({ ...values, [field]: value })
    setErrors({ ...errors, [field]: undefined })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validateAuth(values)
    setErrors(found)
    if (hasErrors(found)) return
    void run(() => onSubmit({ email: values.email.trim(), password: values.password }))
  }

  return (
    <main className="auth">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <p className="header__brand">MateCode</p>
        <h1>{title}</h1>
        {authError && <Alert kind="error">{authError}</Alert>}
        <Input
          label="Correo" type="email" autoComplete="email" value={values.email} error={errors.email}
          onChange={(e) => setField('email', e.target.value)}
        />
        <Input
          label="Contraseña" type="password" autoComplete={passwordAutoComplete}
          value={values.password} error={errors.password}
          onChange={(e) => setField('password', e.target.value)}
        />
        <Button type="submit" loading={submitting}>{submitLabel}</Button>
        <Button variant="secondary" disabled={submitting} onClick={() => void run(loginWithGoogle)}>
          Continuar con Google
        </Button>
        <p className="card__footer">{footer}</p>
      </form>
    </main>
  )
}
