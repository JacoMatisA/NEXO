import { API_NEXO } from "./config";

export type HeroeMision = {
  id: number;
  nombre: string;
  rol: string;
};

export type MisionGraphQL = {
  nombre: string;
  lugar: { nombre: string };
  heroes: HeroeMision[];
};

export type AsignacionGraphQL = {
  id: number;
  equipoId: number;
  misionId: number;
};

const API_GRAPHQL = `${API_NEXO.replace(/\/+$/, "")}/graphql`;

type ErrorGraphQL = {
  message?: string;
  extensions?: { status?: number; code?: string };
};

type RespuestaGraphQL<T> = {
  data?: T;
  errors?: ErrorGraphQL[];
  error?: string | { mensaje?: string };
};

async function ejecutarGraphQL<T>(
  query: string,
  variables: Record<string, unknown>,
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(API_GRAPHQL, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) { //manejo de errores GraphQL
    let mensaje = `Error HTTP ${response.status}`;
    try {
      const cuerpo = (await response.json()) as RespuestaGraphQL<T>;
      const desdeError =
        typeof cuerpo.error === "string" ? cuerpo.error : cuerpo.error?.mensaje;
      mensaje = cuerpo.errors?.[0]?.message || desdeError || mensaje;
    } catch {
      // Se conserva el mensaje HTTP si el cuerpo no es JSON
    }
    const err = new Error(mensaje) as Error & { status: number };
    err.status = response.status;
    throw err;
  }

  const cuerpo = (await response.json()) as RespuestaGraphQL<T>;
  if (Array.isArray(cuerpo.errors) && cuerpo.errors.length > 0) {
    const primero = cuerpo.errors[0];
    const err = new Error(primero?.message || "Error de GraphQL") as Error & {
      status?: number;
    };
    if (typeof primero?.extensions?.status === "number") {
      err.status = primero.extensions.status;
    }
    throw err;
  }

  if (!cuerpo.data) {
    throw new Error("Respuesta GraphQL inválida");
  }
  return cuerpo.data;
}

const QUERY_MISION = `
  query Mision($id: Int!) {
    mision(id: $id) {
      nombre
      lugar {
        nombre
      }
      heroes {
        id
        nombre
        rol
      }
    }
  }
`;

const MUTATION_ASIGNAR = `
  mutation Asignar($input: AsignarInput!) {
    asignarEquipo(input: $input) {
      id
      equipoId
      misionId
    }
  }
`;

export async function consultarMision(id: number): Promise<MisionGraphQL> {
  const data = await ejecutarGraphQL<{ mision: MisionGraphQL }>(QUERY_MISION, { id });
  return data.mision;
}

export async function asignarEquipo(
  token: string,
  input: { equipoId: number; misionId: number }
): Promise<AsignacionGraphQL> {
  const data = await ejecutarGraphQL<{ asignarEquipo: AsignacionGraphQL }>(
    MUTATION_ASIGNAR,
    { input },
    token
  );
  return data.asignarEquipo;
}
