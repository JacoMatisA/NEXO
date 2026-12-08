export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

function esNumeroFinitoNoNegativo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}

export function esEquipo(valor: unknown): valor is Equipo {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return false;
  }
  if (
    !("id" in valor) ||
    !("usuarioId" in valor) ||
    !("nombre" in valor) ||
    !("integrantes" in valor) ||
    !("coste" in valor) ||
    !("potencia" in valor) ||
    !("roles" in valor)
  ) {
    return false;
  }
  return (
    esEnteroPositivo(valor.id) &&
    esEnteroPositivo(valor.usuarioId) &&
    typeof valor.nombre === "string" &&
    Array.isArray(valor.integrantes) &&
    valor.integrantes.every(esEnteroPositivo) &&
    esNumeroFinitoNoNegativo(valor.coste) &&
    esNumeroFinitoNoNegativo(valor.potencia) &&
    Array.isArray(valor.roles) &&
    valor.roles.every((r) => typeof r === "string")
  );
}

export function interpretarEquipo(
  valor: unknown
): { ok: true; equipo: Equipo } | { ok: false; error: string } {
  if (esEquipo(valor)) {
    return { ok: true, equipo: valor };
  }
  return { ok: false, error: "Respuesta inválida" };
}

export type ErrorClasificado =
  | { tipo: "http"; status: number; mensaje: string }
  | { tipo: "formato"; mensaje: string }
  | { tipo: "red"; mensaje: string };

export function clasificarErrorApi(e: unknown): ErrorClasificado {
  if (
    e instanceof Error &&
    "status" in e &&
    typeof (e as { status?: unknown }).status === "number"
  ) {
    const status = (e as { status: number }).status;
    return { tipo: "http", status, mensaje: `Error HTTP ${status}: ${e.message}` };
  }
  if (e instanceof Error && e.message === "Respuesta inválida") {
    return {
      tipo: "formato",
      mensaje: "Error de formato: la API devolvió una respuesta inválida",
    };
  }
  return {
    tipo: "red",
    mensaje: `Error de red: ${e instanceof Error ? e.message : String(e)}`,
  };
}
