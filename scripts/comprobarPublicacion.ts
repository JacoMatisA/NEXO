function quitarBarrasFinales(url: string): string {
  return url.replace(/\/+$/, "");
}

async function consultarStatus(url: string): Promise<number | null> {
  try {
    const respuesta = await fetch(url);
    return respuesta.status;
  } catch {
    return null;
  }
}

export async function comprobarPublicacion(
  frontend: string,
  api: string
): Promise<{ lista: boolean; frontend: number | null; api: number | null }> {
  const urlFrontend = `${quitarBarrasFinales(frontend)}/catalogo`;
  const urlApi = `${quitarBarrasFinales(api)}/salud`;

  const [statusFrontend, statusApi] = await Promise.all([
    consultarStatus(urlFrontend),
    consultarStatus(urlApi),
  ]);

  return {
    lista: statusFrontend === 200 && statusApi === 200,
    frontend: statusFrontend,
    api: statusApi,
  };
}

const proceso = (
  globalThis as { process?: { argv?: string[]; exitCode?: number } }
).process;
const archivoEjecutado = proceso?.argv?.[1]?.replace(/\\/g, "/");

if (
  archivoEjecutado &&
  archivoEjecutado.endsWith("scripts/comprobarPublicacion.ts")
) {
  const [, , frontendArg, apiArg] = proceso?.argv ?? [];
  if (!frontendArg || !apiArg) {
    console.error(
      "Uso: node scripts/comprobarPublicacion.ts <URL_FRONTEND> <URL_API>"
    );
    if (proceso) proceso.exitCode = 1;
  } else {
    void comprobarPublicacion(frontendArg, apiArg).then((resultado) => {
      console.log(JSON.stringify(resultado, null, 2));
      if (!resultado.lista && proceso) {
        proceso.exitCode = 1;
      }
    });
  }
}
