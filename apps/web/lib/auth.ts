import type { Sesion, Usuario } from "../context/sesion";
import { API_NEXO } from "./config";

export type Credenciales = {
  usuario: string;
  clave: string;
};

const API_BASE = API_NEXO.replace(/\/+$/, "");

async function leerError(response: Response): Promise<Error & { status: number }> {
  let mensaje = `Error HTTP ${response.status}`;
  try {
    const cuerpo = (await response.json()) as {
      error?: string | { mensaje?: string; message?: string };
      mensaje?: string;
      message?: string;
    };
    const desdeError =
      typeof cuerpo?.error === "string"
        ? cuerpo.error
        : cuerpo?.error?.mensaje || cuerpo?.error?.message;
    mensaje = desdeError || cuerpo?.mensaje || cuerpo?.message || mensaje;
  } catch {
    // Si el cuerpo no es JSON, se conserva el mensaje con el código HTTP
  }
  const error = new Error(mensaje) as Error & { status: number };
  error.status = response.status;
  return error;
}

export async function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  const response = await fetch(`${API_BASE}/auth/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  if (!response.ok) {
    throw await leerError(response);
  }
  return response.json() as Promise<Sesion>;
}

export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  if (!response.ok) {
    throw await leerError(response);
  }
  return response.json() as Promise<Sesion>;
}

export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  const response = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw await leerError(response);
  }
  return response.json() as Promise<Usuario>;
}

export async function cerrarSesion(token: string): Promise<void> {
  const response = await fetch(`${API_BASE}/auth/logout`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw await leerError(response);
  }
  return undefined;
}
