import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SendSummaryButton } from '../src/features/tasks/SendSummaryButton'
import { sendTasksSummary } from '../src/services/emailService'

vi.mock('../src/services/emailService', () => ({ sendTasksSummary: vi.fn() }))
const send = vi.mocked(sendTasksSummary)
const button = () => screen.getByRole('button')

beforeEach(() => {
  send.mockReset()
  render(<SendSummaryButton email="ana@example.com" tasks={[]} />)
})

describe('SendSummaryButton', () => {
  it('se bloquea mientras envía y luego confirma', async () => {
    let finish!: () => void
    send.mockReturnValue(new Promise((resolve) => { finish = () => resolve({ ok: true }) }))
    await userEvent.click(button())
    expect(button()).toBeDisabled()
    finish()
    expect(await screen.findByText('Resumen enviado a ana@example.com.')).toBeInTheDocument()
    expect(button()).toBeEnabled()
  })

  it('muestra un error si la función falla', async () => {
    send.mockRejectedValue(new Error('MessageRejected'))
    await userEvent.click(button())
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo enviar')
  })
})
