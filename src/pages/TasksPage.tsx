import { Alert } from '../components/Alert'
import { SendSummaryButton } from '../features/tasks/SendSummaryButton'
import { TodoForm } from '../features/tasks/TodoForm'
import { TodoList } from '../features/tasks/TodoList'
import { useAuth } from '../hooks/useAuth'
import { useTasks } from '../hooks/useTasks'

export function TasksPage() {
  const { user } = useAuth()
  const { tasks, loading, error, addTask, editTask, toggleTask, removeTask } = useTasks()
  const done = tasks.filter((t) => t.completed).length

  return (
    <>
      <h1>Mis tareas</h1>
      <TodoForm onSubmit={addTask} />
      {error && <Alert kind="error">{error}</Alert>}
      {loading && <p role="status">Cargando tareas…</p>}
      {!loading && tasks.length > 0 && <p>{done} de {tasks.length} completadas</p>}
      {!loading && tasks.length > 0 && user?.email && <SendSummaryButton email={user.email} tasks={tasks} />}
      {/* Con un error y sin datos no se muestra "no tienes tareas": podría ser falso */}
      {!loading && (tasks.length > 0 || !error) && (
        <TodoList tasks={tasks} onToggle={toggleTask} onEdit={editTask} onRemove={removeTask} />
      )}
    </>
  )
}
