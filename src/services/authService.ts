// src/services/authService.ts
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  type UserCredential,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { auth } from "./firebase";

export function register(email: string, password: string): Promise<UserCredential> {
  return createUserWithEmailAndPassword(auth, email, password);
}

export function login(email: string, password: string): Promise<UserCredential> {
  return signInWithEmailAndPassword(auth, email, password);
}

export function loginWithGoogle(): Promise<UserCredential> {
  return signInWithPopup(auth, new GoogleAuthProvider());
}

export function logout(): Promise<void> {
  return signOut(auth);
}

// Traduce los códigos internos de Firebase a mensajes claros (lo pide la guía, hito 3)
const AUTH_MESSAGES: Record<string, string> = {
  "auth/email-already-in-use": "Ese correo ya tiene una cuenta.",
  "auth/invalid-email": "El correo no es válido.",
  "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
  "auth/invalid-credential": "Correo o contraseña incorrectos.",
  "auth/user-not-found": "No existe una cuenta con ese correo.",
  "auth/wrong-password": "Correo o contraseña incorrectos.",
  "auth/too-many-requests": "Demasiados intentos. Espera un momento y vuelve a intentar.",
  "auth/popup-closed-by-user": "Cerraste la ventana de Google antes de terminar.",
  "auth/popup-blocked": "El navegador bloqueó la ventana de Google. Permite las ventanas emergentes.",
  "auth/operation-not-allowed": "Este método de acceso no está habilitado en Firebase.",
  "auth/unauthorized-domain": "Este dominio no está autorizado en Firebase.",
  "auth/password-does-not-meet-requirements": "La contraseña no cumple los requisitos de seguridad.",
  "auth/network-request-failed": "No hay conexión. Revisa tu internet.",
};

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    const message = AUTH_MESSAGES[error.code];
    if (message) return message;
    console.error("Error de Firebase Auth sin traducir:", error.code); // solo el código, sin datos del usuario
    return "Ocurrió un error al autenticar. Intenta de nuevo.";
  }
  return "Ocurrió un error inesperado.";
}
