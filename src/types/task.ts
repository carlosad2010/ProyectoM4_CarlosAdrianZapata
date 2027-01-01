// src/types/task.ts
export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: number; // milisegundos (Date.now())
}

// Lo que el formulario entrega para crear o editar
export interface TaskInput {
  title: string;
  description: string;
}
