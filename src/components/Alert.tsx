import type { ReactNode } from 'react'

interface AlertProps {
  kind: 'error' | 'success'
  children: ReactNode
}

export function Alert({ kind, children }: AlertProps) {
  return <p className={`alert alert--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</p>
}
