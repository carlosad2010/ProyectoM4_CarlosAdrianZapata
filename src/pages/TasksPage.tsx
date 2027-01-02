import { useState } from 'react'
import { Alert } from '../components/Alert'
import { SendSummaryButton } from '../features/tasks/SendSummaryButton'
import { TaskFilterBar } from '../features/tasks/TaskFilterBar'
import { TodoForm } from '../features/tasks/TodoForm'
import { TodoList } from '../features/tasks/TodoList'
import { useAuth } from '../hooks/useAuth'
import { useTasks } from '../hooks/useTasks'
import type { TaskFilter } from '../types/filter'
import { filterTasks } from '../utils/filterTasks'

const EMPTY_BY_FILTER: Record<TaskFilter, string | undefined> = {
  all: undefined, // usa el mensaje por defecto de TodoList
  pending: 'No tienes tareas pendientes.',
  completed: 'Aún no has completado ninguna tarea.',
}

export function TasksPage() {
  const { user } = useAuth()
  const { tasks, loading, error, addTask, editTask, toggleTask, removeTask } = useTasks()
  const [filter, setFilter] = useState<TaskFilter>('all')
  const done = tasks.filter((t) => t.completed).length

  return (
    <>
      <h1>Mis tareas</h1>
      <TodoForm onSubmit={addTask} />
      {error && <Alert kind="error">{error}</Alert>}
      {loading && <p role="status">Cargando tareas…</p>}
      {!loading && tasks.length > 0 && <p>{done} de {tasks.length} completadas</p>}
      {!loading && tasks.length > 0 && user?.email && <SendSummaryButton email={user.email} tasks={tasks} />}
      {!loading && tasks.length > 0 && <TaskFilterBar value={filter} onChange={setFilter} />}
      {/* Con un error y sin datos no se muestra "no tienes tareas": podría ser falso */}
      {!loading && (tasks.length > 0 || !error) && (
        <TodoList
          tasks={filterTasks(tasks, filter)} emptyMessage={EMPTY_BY_FILTER[filter]}
          onToggle={toggleTask} onEdit={editTask} onRemove={removeTask}
        />
      )}
    </>
  )
}
