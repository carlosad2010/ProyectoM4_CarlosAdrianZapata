import type { Task } from '../../types/task'
import { TodoItem, type TaskActions } from './TodoItem'

export function TodoList({ tasks, ...actions }: TaskActions & { tasks: Task[] }) {
  if (tasks.length === 0) {
    return <p className="empty">Aún no tienes tareas. Crea la primera arriba.</p>
  }
  return (
    <ul className="tasks">
      {tasks.map((task) => <TodoItem key={task.id} task={task} {...actions} />)}
    </ul>
  )
}
