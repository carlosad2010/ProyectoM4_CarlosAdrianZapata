import type { Task } from '../../types/task'
import { TodoItem, type TaskActions } from './TodoItem'

type TodoListProps = TaskActions & { tasks: Task[]; emptyMessage?: string }

export function TodoList({ tasks, emptyMessage = 'Aún no tienes tareas. Crea la primera arriba.', ...actions }: TodoListProps) {
  if (tasks.length === 0) {
    return <p className="empty">{emptyMessage}</p>
  }
  return (
    <ul className="tasks">
      {tasks.map((task) => <TodoItem key={task.id} task={task} {...actions} />)}
    </ul>
  )
}
