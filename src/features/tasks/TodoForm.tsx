// Sirve para crear y editar: si recibe initialValues, arranca con esos datos.
import { useState, type FormEvent } from 'react'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import type { FormErrors } from '../../types/forms'
import type { TaskInput } from '../../types/task'
import { hasErrors, validateTask } from '../../utils/validation'

const EMPTY: TaskInput = { title: '', description: '' }

interface TodoFormProps {
  initialValues?: TaskInput
  submitLabel?: string
  onSubmit: (values: TaskInput) => Promise<boolean> // true si se guardó
  onCancel?: () => void
}

export function TodoForm({ initialValues = EMPTY, submitLabel = 'Agregar tarea', onSubmit, onCancel }: TodoFormProps) {
  const [values, setValues] = useState<TaskInput>(initialValues)
  const [errors, setErrors] = useState<FormErrors<TaskInput>>({})
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validateTask(values)
    setErrors(found)
    if (hasErrors(found)) return

    setSaving(true)
    const saved = await onSubmit({ title: values.title.trim(), description: values.description.trim() })
    setSaving(false)
    if (saved) setValues(initialValues) // si falló, se conserva lo escrito
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <Input
        label="Título" value={values.title} error={errors.title}
        onChange={(e) => setValues({ ...values, title: e.target.value })}
      />
      <Input
        multiline label="Descripción" rows={3} value={values.description} error={errors.description}
        onChange={(e) => setValues({ ...values, description: e.target.value })}
      />
      <div className="actions">
        <Button type="submit" loading={saving}>{submitLabel}</Button>
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancelar</Button>}
      </div>
    </form>
  )
}
