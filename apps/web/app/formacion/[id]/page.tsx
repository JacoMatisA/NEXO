import Link from "next/link";
import { Suspense } from "react";
import { etiquetaMision } from "../../../../../packages/dominio/etiqueta";
import { DetalleMisionGraphQL } from "../../../components/DetalleMisionGraphQL";
import { EscenarioEscuadron } from "../../../components/EscenarioEscuadron";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { API_NEXO } from "../../../lib/config";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

type DatosMision = {
  nombre: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};

function buscarMisionEnCatalogo(datos: unknown, misionId: number): DatosMision {
  if (typeof datos === "object" && datos !== null && "misiones" in datos) {
    const lista = (datos as { misiones?: unknown }).misiones;
    if (Array.isArray(lista)) {
      for (const item of lista) {
        if (typeof item === "object" && item !== null && "id" in item && item.id === misionId) {
          const reg = item as Record<string, unknown>;
          const base = etiquetaMision({
            nombre: typeof reg.nombre === "string" ? reg.nombre : undefined,
            presupuesto: typeof reg.presupuesto === "number" ? reg.presupuesto : undefined,
          });
          const roles = Array.isArray(reg.rolesRequeridos)
            ? reg.rolesRequeridos.filter((r): r is string => typeof r === "string")
            : [];
          return {
            nombre: base.nombre,
            presupuesto: base.presupuesto,
            objetivo: typeof reg.objetivo === "number" ? reg.objetivo : 0,
            rolesRequeridos: roles,
          };
        }
      }
    }
  }
  return { nombre: `Misión ${misionId}`, presupuesto: 100, objetivo: 0, rolesRequeridos: [] };
}

// Formación de un equipo para una misión (tema dorado vía clase tema-formacion).
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  let datosMision: DatosMision = {
    nombre: `Misión ${id}`,
    presupuesto: 100,
    objetivo: 0,
    rolesRequeridos: [],
  };
  try {
    const catalogo = await cargarCatalogoServidor(API_NEXO);
    datosMision = buscarMisionEnCatalogo(catalogo, misionId);
  } catch {
    // Si falla la carga previa, el detalle GraphQL y el catálogo cliente gestionan sus propios errores
  }

  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>
        Formación · {datosMision.nombre} (#{id})
      </h1>
      <DetalleMisionGraphQL misionId={misionId} />
      <EscenarioEscuadron />
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <Suspense fallback={<p role="status">Cargando filtros…</p>}>
            <FiltrosCatalogo />
          </Suspense>
        </section>
        <PanelEquipo
          misionId={misionId}
          presupuesto={datosMision.presupuesto}
          objetivo={datosMision.objetivo}
          rolesRequeridos={datosMision.rolesRequeridos}
        />
      </div>
    </main>
  );
}
