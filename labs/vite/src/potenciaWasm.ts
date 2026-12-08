import type { Heroe } from "@dominio/tipos";

export type FuncionMedia = (
  fuerza: number,
  inteligencia: number,
  velocidad: number
) => number;

export type MotorPotencia = {
  motor: "wasm" | "js-fallback";
  media: FuncionMedia;
  tiempoCargaMs: number;
  error?: string;
};

export function mediaJS(
  fuerza: number,
  inteligencia: number,
  velocidad: number
): number {
  return (fuerza + inteligencia + velocidad) / 3;
}

export function calcularPotenciaEquipo(
  equipo: Heroe[],
  media: FuncionMedia = mediaJS
): number {
  const suma = equipo.reduce(
    (acum, heroe) =>
      acum + media(heroe.fuerza, heroe.inteligencia, heroe.velocidad),
    0
  );
  return Math.round(suma);
}

export async function cargarMotorPotencia(
  url = "/potencia.wasm"
): Promise<MotorPotencia> {
  const inicio = performance.now();
  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
      throw new Error(`HTTP ${respuesta.status} al cargar ${url}`);
    }
    let instancia: WebAssembly.WebAssemblyInstantiatedSource;
    if (typeof WebAssembly.instantiateStreaming === "function") {
      try {
        instancia = await WebAssembly.instantiateStreaming(respuesta.clone());
      } catch {
        const bytes = await respuesta.arrayBuffer();
        instancia = await WebAssembly.instantiate(bytes);
      }
    } else {
      const bytes = await respuesta.arrayBuffer();
      instancia = await WebAssembly.instantiate(bytes);
    }
    const exportar = instancia.instance.exports.media;
    if (typeof exportar !== "function") {
      throw new Error("El módulo WASM no exporta la función media");
    }
    return {
      motor: "wasm",
      media: exportar as FuncionMedia,
      tiempoCargaMs: Number((performance.now() - inicio).toFixed(2)),
    };
  } catch (e: unknown) {
    return {
      motor: "js-fallback",
      media: mediaJS,
      tiempoCargaMs: Number((performance.now() - inicio).toFixed(2)),
      error: e instanceof Error ? e.message : String(e),
    };
  }
}
