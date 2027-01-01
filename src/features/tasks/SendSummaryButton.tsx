// Pide a la Vercel Function que envíe el resumen y muestra el resultado.
import { useState } from 'react'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { sendTasksSummary } from '../../services/emailService'
import type { Task } from '../../types/task'

type Status = 'idle' | 'loading' | 'success' | 'error' // un solo estado evita combinaciones imposibles

export function SendSummaryButton({ email, tasks }: { email: string; tasks: Task[] }) {
  const [status, setStatus] = useState<Status>('idle')

  const handleClick = async () => {
    setStatus('loading')
    try {
      await sendTasksSummary(email, tasks)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="summary">
      <Button variant="secondary" loading={status === 'loading'} onClick={() => void handleClick()}>
        Enviar resumen por correo
      </Button>
      {status === 'success' && <Alert kind="success">Resumen enviado a {email}.</Alert>}
      {status === 'error' && <Alert kind="error">No se pudo enviar el resumen. Intenta de nuevo.</Alert>}
    </div>
  )
}
