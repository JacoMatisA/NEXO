import { describe, expect, it } from "vitest";
import {
  revisarEntrega,
  type Evidencia,
} from "../packages/dominio/revisarEntrega";

function crearEvidencia(paso: number): Evidencia {
  return {
    paso,
    ruta: `ruta/paso-${paso}.ts`,
    simbolo: `simboloPaso${paso}`,
    prueba: `prueba paso ${paso}`,
  };
}

const EVIDENCIAS_NEXO: Evidencia[] = [
  {
    paso: 1,
    ruta: "package.json",
    simbolo: "scripts",
    prueba: "npm ci && npm run build",
  },
  {
    paso: 2,
    ruta: "labs/vite/src/TarjetaHeroe.tsx",
    simbolo: "TarjetaHeroe",
    prueba: "npm run dev",
  },
  {
    paso: 3,
    ruta: "packages/dominio/esquemas.ts",
    simbolo: "validarCatalogo",
    prueba: "npm run typecheck",
  },
  {
    paso: 4,
    ruta: "packages/dominio/filtrar.ts",
    simbolo: "filtrarHeroes",
    prueba: "tests/dominio.test.ts",
  },
  {
    paso: 5,
    ruta: "packages/dominio/resumir.ts",
    simbolo: "resumirEquipo",
    prueba: "tests/dominio.test.ts",
  },
  {
    paso: 6,
    ruta: "packages/dominio/reclutar.ts",
    simbolo: "reclutar",
    prueba: "tests/dominio.test.ts",
  },
  {
    paso: 7,
    ruta: "packages/dominio/etiqueta.ts",
    simbolo: "etiquetaMision",
    prueba: "npm run build",
  },
  {
    paso: 8,
    ruta: "packages/dominio/cargar.ts",
    simbolo: "cargarJSON",
    prueba: "npm run dev",
  },
  {
    paso: 9,
    ruta: "labs/vite/src/useCatalogo.ts",
    simbolo: "useCatalogo",
    prueba: "npm run dev",
  },
  {
    paso: 10,
    ruta: "packages/dominio/equipoReducer.ts",
    simbolo: "equipoReducer",
    prueba: "tests/equipo.test.ts",
  },
  {
    paso: 11,
    ruta: "packages/dominio/filtros.ts",
    simbolo: "serializarFiltros",
    prueba: "npm run dev",
  },
  {
    paso: 12,
    ruta: "labs/vite/src/EstadoCatalogo.tsx",
    simbolo: "EstadoCatalogo",
    prueba: "tests/EstadoCatalogo.test.tsx",
  },
  {
    paso: 13,
    ruta: "eslint.config.js",
    simbolo: "scripts",
    prueba: "npm run lint && npm run format:check",
  },
  {
    paso: 14,
    ruta: "tests/equipo.contrato.ts",
    simbolo: "probarReducer",
    prueba: "tests/equipo.test.ts",
  },
  {
    paso: 15,
    ruta: "apps/web/components/EnlaceHeroe.tsx",
    simbolo: "rutaHeroe",
    prueba: "npm --prefix apps/web run build",
  },
  {
    paso: 16,
    ruta: "apps/web/lib/catalogoServidor.ts",
    simbolo: "cargarCatalogoServidor",
    prueba: "npm --prefix apps/web run build",
  },
  {
    paso: 17,
    ruta: "apps/web/lib/servicios.ts",
    simbolo: "obtenerHeroes",
    prueba: "npm --prefix apps/web run build",
  },
  {
    paso: 18,
    ruta: "apps/web/lib/operaciones.ts",
    simbolo: "listarEquipos",
    prueba: "npm --prefix apps/web run build",
  },
  {
    paso: 19,
    ruta: "apps/web/lib/auth.ts",
    simbolo: "iniciarSesion",
    prueba: "npm --prefix apps/web run build",
  },
  {
    paso: 20,
    ruta: "apps/web/lib/formularioEquipo.ts",
    simbolo: "equipoSchema",
    prueba: "npm --prefix apps/web run build",
  },
  {
    paso: 21,
    ruta: "apps/web/lib/respuestaEquipo.ts",
    simbolo: "esEquipo",
    prueba: "npm --prefix apps/web run build",
  },
  {
    paso: 22,
    ruta: "apps/web/lib/consultas.ts",
    simbolo: "consultarMision",
    prueba: "npm --prefix apps/web run build",
  },
  {
    paso: 23,
    ruta: "labs/signals/src/presupuesto.ts",
    simbolo: "crearPresupuesto",
    prueba: "npm --prefix labs/signals run build",
  },
  {
    paso: 24,
    ruta: "labs/vite/src/potenciaWasm.ts",
    simbolo: "calcularPotenciaEquipo",
    prueba: "tests/potenciaWasm.test.ts",
  },
  {
    paso: 25,
    ruta: "apps/web/lib/cacheCatalogo.ts",
    simbolo: "crearCacheCatalogo",
    prueba: "tests/cacheCatalogo.test.ts",
  },
  {
    paso: 26,
    ruta: "packages/dominio/normalizarIds.ts",
    simbolo: "normalizarIds",
    prueba: "tests/normalizarIds.test.ts",
  },
  {
    paso: 27,
    ruta: ".github/workflows/ci.yml",
    simbolo: "verificar",
    prueba: "GitHub Actions CI",
  },
  {
    paso: 28,
    ruta: "scripts/comprobarPublicacion.ts",
    simbolo: "comprobarPublicacion",
    prueba: "tests/comprobarPublicacion.test.ts",
  },
  {
    paso: 29,
    ruta: "packages/dominio/revisarEntrega.ts",
    simbolo: "revisarEntrega",
    prueba: "tests/revisarEntrega.test.ts",
  },
];

describe("revisarEntrega", () => {
  it("devuelve lista true cuando las 29 evidencias están completas y sin duplicados", () => {
    const todas = Array.from({ length: 29 }, (_, i) => crearEvidencia(i + 1));
    expect(revisarEntrega(todas)).toEqual({ lista: true, faltantes: [] });
  });

  it("detecta un paso ausente y lo reporta en faltantes", () => {
    const sin19 = Array.from({ length: 29 }, (_, i) =>
      crearEvidencia(i + 1)
    ).filter((e) => e.paso !== 19);
    expect(revisarEntrega(sin19)).toEqual({ lista: false, faltantes: [19] });
  });

  it("marca duplicados y campos vacíos, ignora pasos fuera de 1-29 y ordena faltantes", () => {
    const base = Array.from({ length: 29 }, (_, i) =>
      crearEvidencia(i + 1)
    ).map((e) => (e.paso === 12 ? { ...e, prueba: "   " } : e));
    base.push(crearEvidencia(7)); // duplicado
    base.push(crearEvidencia(0)); // fuera de rango
    base.push(crearEvidencia(30)); // fuera de rango
    base.push({ paso: 1.5, ruta: "x", simbolo: "y", prueba: "z" }); // no entero

    expect(revisarEntrega(base)).toEqual({ lista: false, faltantes: [7, 12] });
  });

  it("valida que el índice real de los 29 pasos de NEXO no tenga huecos", () => {
    expect(revisarEntrega(EVIDENCIAS_NEXO)).toEqual({
      lista: true,
      faltantes: [],
    });
  });
});
