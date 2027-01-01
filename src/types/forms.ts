export interface AuthFormValues {
  email: string
  password: string
}

// Un mensaje opcional por cada campo del formulario
export type FormErrors<T> = Partial<Record<keyof T, string>>
