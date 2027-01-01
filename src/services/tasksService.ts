// src/services/tasksService.ts
// Todo el acceso a Firestore de las tareas vive aquí (no en los componentes).
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Task, TaskInput } from "../types/task";

const tasksRef = collection(db, "tasks");

// Suscripción en tiempo real a las tareas del usuario. Devuelve la función para cancelarla.
export function subscribeToTasks(
  userId: string,
  onData: (tasks: Task[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const q = query(tasksRef, where("userId", "==", userId));
  return onSnapshot(
    q,
    (snapshot) => {
      const tasks = snapshot.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Task, "id">) }))
        .sort((a, b) => b.createdAt - a.createdAt); // ordena en el cliente: no pide índice compuesto
      onData(tasks);
    },
    onError
  );
}

export async function createTask(userId: string, input: TaskInput): Promise<void> {
  await addDoc(tasksRef, {
    userId,
    title: input.title.trim(),
    description: input.description.trim(),
    completed: false,
    createdAt: Date.now(),
  });
}

export async function updateTask(taskId: string, input: TaskInput): Promise<void> {
  await updateDoc(doc(db, "tasks", taskId), {
    title: input.title.trim(),
    description: input.description.trim(),
  });
}

export async function toggleTask(taskId: string, completed: boolean): Promise<void> {
  await updateDoc(doc(db, "tasks", taskId), { completed });
}

export async function deleteTask(taskId: string): Promise<void> {
  await deleteDoc(doc(db, "tasks", taskId));
}
