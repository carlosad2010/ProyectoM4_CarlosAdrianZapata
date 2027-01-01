import { useState } from 'react'
import { Button } from '../../components/Button'
import type { Task, TaskInput } from '../../types/task'
import { TodoForm } from './TodoForm'

export interface TaskActions {
  onToggle: (task: Task) => Promise<boolean>
  onEdit: (id: string, input: TaskInput) => Promise<boolean>
  onRemove: (id: string) => Promise<boolean>
}

export function TodoItem({ task, onToggle, onEdit, onRemove }: TaskActions & { task: Task }) {
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <li>
        <TodoForm
          initialValues={{ title: task.title, description: task.description }}
          submitLabel="Guardar cambios"
          onCancel={() => setEditing(false)}
          onSubmit={async (input) => {
            const saved = await onEdit(task.id, input)
            if (saved) setEditing(false)
            return saved
          }}
        />
      </li>
    )
  }

  return (
    <li className={`task ${task.completed ? 'task--done' : ''}`.trim()}>
      <label className="task__main">
        <input type="checkbox" checked={task.completed} onChange={() => void onToggle(task)} />
        <span className="task__title">{task.title}</span>
      </label>
      {task.description && <p className="task__description">{task.description}</p>}
      <div className="actions">
        <Button variant="secondary" aria-label={`Editar ${task.title}`} onClick={() => setEditing(true)}>Editar</Button>
        <Button variant="danger" aria-label={`Eliminar ${task.title}`} onClick={() => void onRemove(task.id)}>Eliminar</Button>
      </div>
    </li>
  )
}
