import { Button } from '../../components/Button'
import type { TaskFilter } from '../../types/filter'

const OPTIONS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'completed', label: 'Completadas' },
]

interface TaskFilterBarProps {
  value: TaskFilter
  onChange: (value: TaskFilter) => void
}

export function TaskFilterBar({ value, onChange }: TaskFilterBarProps) {
  return (
    <div className="actions" role="group" aria-label="Filtrar tareas">
      {OPTIONS.map((option) => (
        <Button
          key={option.value}
          variant={option.value === value ? 'primary' : 'secondary'}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}
