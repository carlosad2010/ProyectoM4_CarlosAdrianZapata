// src/hooks/useTasks.ts
// Une la sesión con Firestore: tareas, carga, error y acciones. La UI se actualiza sola por onSnapshot.
import { useEffect, useState } from "react";
import { useAuth } from "./useAuth";
import * as tasksService from "../services/tasksService";
import type { Task, TaskInput } from "../types/task";

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsubscribe = tasksService.subscribeToTasks(
      user.uid,
      (data) => {
        setTasks(data);
        setLoading(false);
        setError(null);
      },
      () => {
        setError("No se pudieron cargar tus tareas.");
        setLoading(false);
      }
    );
    return unsubscribe; // evita memory leaks al desmontar o cambiar de usuario
  }, [user]);

  // Envuelve cada acción para mostrar un error claro si falla. Devuelve true si salió bien,
  // así el formulario sabe si puede vaciarse o debe conservar lo escrito.
  const run = async (action: () => Promise<void>, message: string): Promise<boolean> => {
    try {
      setError(null);
      await action();
      return true;
    } catch {
      setError(message);
      return false;
    }
  };

  return {
    tasks,
    loading,
    error,
    addTask: (input: TaskInput) =>
      user ? run(() => tasksService.createTask(user.uid, input), "No se pudo crear la tarea.") : Promise.resolve(false),
    editTask: (id: string, input: TaskInput) =>
      run(() => tasksService.updateTask(id, input), "No se pudo editar la tarea."),
    toggleTask: (task: Task) =>
      run(() => tasksService.toggleTask(task.id, !task.completed), "No se pudo actualizar la tarea."),
    removeTask: (id: string) => run(() => tasksService.deleteTask(id), "No se pudo eliminar la tarea."),
  };
}
