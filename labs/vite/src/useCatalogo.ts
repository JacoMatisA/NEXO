import { useEffect, useState } from "react";
import { cargarJSON } from "../../../packages/dominio/cargar";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { validarCatalogo } from "../../../packages/dominio/esquemas";
import type { Heroe } from "../../../packages/dominio/tipos";

export function useCatalogo(url: string) {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setCarga({ estado: "cargando" });
    cargarJSON<unknown>(url, controller.signal)
      .then(datos => {
        setCarga({ estado: "listo", datos: validarCatalogo(datos) });
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) {
          setCarga({ estado: "error", mensaje: e instanceof Error ? e.message : String(e) });
        }
      });
    return () => controller.abort();
  }, [url, intento]);

  return {
    carga,
    heroes: carga.estado === "listo" ? carga.datos : [],
    cargando: carga.estado === "cargando",
    error: carga.estado === "error" ? carga.mensaje : "",
    reintentar: () => setIntento(n => n + 1),
  };
}
