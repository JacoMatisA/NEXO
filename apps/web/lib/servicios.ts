import type { Heroe } from "../../../packages/dominio/tipos";
import { API_NEXO } from "./config";
import { interpretarEquipo, type Equipo } from "./respuestaEquipo";

export type { Equipo };

export type Pagina<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type EntradaEquipo = {
  nombre: string;
  integrantes: number[];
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

export async function obtenerHeroes(pagina: number): Promise<Pagina<Heroe>> {
  const response = await fetch(`${API_BASE}/heroes?pagina=${pagina}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw await leerError(response);
  }
  return response.json();
}

export async function obtenerHeroe(id: number): Promise<Heroe> {
  const response = await fetch(`${API_BASE}/heroes/${id}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw await leerError(response);
  }
  return response.json();
}

export async function crearEquipo(token: string, datos: EntradaEquipo): Promise<Equipo> {
  const response = await fetch(`${API_BASE}/equipos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });
  if (!response.ok) {
    throw await leerError(response);
  }
  const cuerpo: unknown = await response.json();
  const interpretado = interpretarEquipo(cuerpo);
  if (!interpretado.ok) {
    throw new Error(interpretado.error);
  }
  return interpretado.equipo;
}
