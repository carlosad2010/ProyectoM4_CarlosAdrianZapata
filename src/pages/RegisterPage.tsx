import { Link } from 'react-router-dom'
import { AuthForm } from '../features/auth/AuthForm'
import { register } from '../services/authService'

export function RegisterPage() {
  return (
    <AuthForm
      title="Crea tu cuenta"
      submitLabel="Registrarme"
      passwordAutoComplete="new-password"
      onSubmit={({ email, password }) => register(email, password)}
      footer={<>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></>}
    />
  )
}
