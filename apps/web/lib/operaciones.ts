import { API_NEXO } from "./config";
import { interpretarEquipo, type Equipo } from "./respuestaEquipo";

export type { Equipo };

export type EntradaEquipo = {
  nombre: string;
  integrantes: number[];
};

export type EntradaAsignacion = {
  equipoId: number;
  misionId: number;
};

export type Asignacion = {
  id: number;
  usuarioId: number;
  equipoId: number;
  misionId: number;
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

async function peticion<T>(
  ruta: string,
  token: string,
  metodo: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  datos?: Record<string, unknown>
): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };
  if (datos !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE}${ruta}`, {
    method: metodo,
    headers,
    ...(datos !== undefined ? { body: JSON.stringify(datos) } : {}),
  });

  if (!response.ok) {
    throw await leerError(response);
  }
  if (response.status === 204 || metodo === "DELETE") {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

function validarUnEquipo(valor: unknown): Equipo {
  const res = interpretarEquipo(valor);
  if (!res.ok) throw new Error(res.error);
  return res.equipo;
}

export async function listarEquipos(token: string): Promise<Equipo[]> {
  const datos = await peticion<unknown>("/equipos", token, "GET");
  if (!Array.isArray(datos)) throw new Error("Respuesta inválida");
  return datos.map(validarUnEquipo);
}

export async function obtenerEquipo(token: string, id: number): Promise<Equipo> {
  const datos = await peticion<unknown>(`/equipos/${id}`, token, "GET");
  return validarUnEquipo(datos);
}

export async function crearEquipo(token: string, datos: EntradaEquipo): Promise<Equipo> {
  const res = await peticion<unknown>("/equipos", token, "POST", datos);
  return validarUnEquipo(res);
}

export async function reemplazarEquipo(
  token: string,
  id: number,
  datos: EntradaEquipo
): Promise<Equipo> {
  const res = await peticion<unknown>(`/equipos/${id}`, token, "PUT", datos);
  return validarUnEquipo(res);
}

export async function actualizarEquipo(
  token: string,
  id: number,
  cambios: Partial<EntradaEquipo>
): Promise<Equipo> {
  const res = await peticion<unknown>(`/equipos/${id}`, token, "PATCH", cambios);
  return validarUnEquipo(res);
}

export async function eliminarEquipo(token: string, id: number): Promise<void> {
  return peticion<void>(`/equipos/${id}`, token, "DELETE");
}

export async function listarAsignaciones(token: string): Promise<Asignacion[]> {
  return peticion<Asignacion[]>("/asignaciones", token, "GET");
}

export async function obtenerAsignacion(token: string, id: number): Promise<Asignacion> {
  return peticion<Asignacion>(`/asignaciones/${id}`, token, "GET");
}

export async function crearAsignacion(
  token: string,
  datos: EntradaAsignacion
): Promise<Asignacion> {
  return peticion<Asignacion>("/asignaciones", token, "POST", datos);
}

export async function reemplazarAsignacion(
  token: string,
  id: number,
  datos: EntradaAsignacion
): Promise<Asignacion> {
  return peticion<Asignacion>(`/asignaciones/${id}`, token, "PUT", datos);
}

export async function actualizarAsignacion(
  token: string,
  id: number,
  cambios: Partial<EntradaAsignacion>
): Promise<Asignacion> {
  return peticion<Asignacion>(`/asignaciones/${id}`, token, "PATCH", cambios);
}

export async function eliminarAsignacion(token: string, id: number): Promise<void> {
  return peticion<void>(`/asignaciones/${id}`, token, "DELETE");
}

export type EntradaMision = {
  nombre: string;
  lugarId: number;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
  riesgo?: string;
  descripcion?: string;
};

export type MisionCreada = EntradaMision & {
  id: number;
};

export async function crearMision(token: string, datos: EntradaMision): Promise<MisionCreada> {
  return peticion<MisionCreada>("/misiones", token, "POST", datos);
}
