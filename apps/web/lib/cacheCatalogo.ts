import type { Heroe } from "../../../packages/dominio/tipos";
import { obtenerHeroes } from "./servicios";

export function crearCacheCatalogo<T>(
  cargar: () => Promise<T>
): { obtener: () => Promise<T>; invalidar: () => void } {
  let version = 0;
  let tieneValor = false;
  let valor!: T;
  let enVuelo: Promise<T> | null = null;

  function obtener(): Promise<T> {
    if (tieneValor) {
      return Promise.resolve(valor);
    }
    if (enVuelo) {
      return enVuelo;
    }

    const miVersion = version;
    let carga: Promise<T>;
    try {
      carga = cargar();
    } catch (error) {
      return Promise.reject(error);
    }

    const promesa = carga.then(
      (resultado) => {
        if (miVersion === version) {
          valor = resultado;
          tieneValor = true;
          enVuelo = null;
        }
        return resultado;
      },
      (error) => {
        if (miVersion === version) {
          enVuelo = null;
        }
        throw error;
      }
    );

    enVuelo = promesa;
    return promesa;
  }

  function invalidar(): void {
    version += 1;
    tieneValor = false;
    enVuelo = null;
  }

  return { obtener, invalidar };
}

export async function cargarTodosLosHeroes(): Promise<Heroe[]> {
  const heroes: Heroe[] = [];
  let pagina = 1;
  while (true) {
    const res = await obtenerHeroes(pagina);
    heroes.push(...res.results);
    if (!res.next) break;
    pagina += 1;
  }
  return heroes;
}

// Caché en memoria únicamente para el catálogo público (nunca para datos privados de sesión).
export const cacheCatalogoPublico = crearCacheCatalogo<Heroe[]>(cargarTodosLosHeroes);
