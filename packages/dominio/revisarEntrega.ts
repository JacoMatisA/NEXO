export type Evidencia = {
  paso: number;
  ruta: string;
  simbolo: string;
  prueba: string;
};

const TOTAL_PASOS = 29;

function esEvidenciaValida(evidencia: Evidencia): boolean {
  return [evidencia.ruta, evidencia.simbolo, evidencia.prueba].every(
    (campo) => typeof campo === "string" && campo.trim().length > 0
  );
}

export function revisarEntrega(evidencias: Evidencia[]): {
  lista: boolean;
  faltantes: number[];
} {
  const porPaso = new Map<number, Evidencia[]>();

  for (const evidencia of evidencias) {
    const { paso } = evidencia;
    if (!Number.isInteger(paso) || paso < 1 || paso > TOTAL_PASOS) {
      continue;
    }
    const listaPaso = porPaso.get(paso) ?? [];
    listaPaso.push(evidencia);
    porPaso.set(paso, listaPaso);
  }

  const faltantes = Array.from(
    { length: TOTAL_PASOS },
    (_, indice) => indice + 1
  ).filter((paso) => {
    const entradas = porPaso.get(paso);
    if (!entradas || entradas.length !== 1) {
      return true;
    }
    return !esEvidenciaValida(entradas[0]);
  });

  return {
    lista: faltantes.length === 0,
    faltantes,
  };
}
