import { Link } from 'react-router-dom'
import { AuthForm } from '../features/auth/AuthForm'
import { login } from '../services/authService'

export function LoginPage() {
  return (
    <AuthForm
      title="Inicia sesión"
      submitLabel="Entrar"
      passwordAutoComplete="current-password"
      onSubmit={({ email, password }) => login(email, password)}
      footer={<>¿No tienes cuenta? <Link to="/register">Regístrate</Link></>}
    />
  )
}
