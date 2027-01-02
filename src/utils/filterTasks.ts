// Función pura: no modifica la lista original, solo devuelve las tareas que se ven.
import type { TaskFilter } from '../types/filter'
import type { Task } from '../types/task'

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  if (filter === 'all') return tasks
  return tasks.filter((task) => task.completed === (filter === 'completed'))
}
