// Une label, control y error con ids, para que los lectores de pantalla anuncien el error.
import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'

interface FieldProps {
  label: string
  error?: string
}

type InputProps = FieldProps &
  (
    | ({ multiline?: false } & InputHTMLAttributes<HTMLInputElement>)
    | ({ multiline: true } & TextareaHTMLAttributes<HTMLTextAreaElement>)
  )

export function Input({ label, error, ...props }: InputProps) {
  const id = useId()
  const errorId = `${id}-error`
  const a11y = { id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? errorId : undefined }

  let control
  if (props.multiline) {
    const { multiline: _multiline, ...rest } = props
    control = <textarea {...rest} {...a11y} />
  } else {
    const { multiline: _multiline, ...rest } = props
    control = <input {...rest} {...a11y} />
  }

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {control}
      {error && <p id={errorId} className="field__error">{error}</p>}
    </div>
  )
}
