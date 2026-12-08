import Link from "next/link";
import { Suspense } from "react";
import { DetalleMisionGraphQL } from "../../../components/DetalleMisionGraphQL";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { Pendiente } from "../../../components/Pendiente";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      <DetalleMisionGraphQL misionId={misionId} />
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <Suspense fallback={<p role="status">Cargando filtros…</p>}>
            <FiltrosCatalogo />
          </Suspense>
          <Pendiente pasos={[25]} titulo="Héroes para reclutar">
            Reutiliza la lista del catálogo con TarjetaHeroe y la caché del paso 25.
          </Pendiente>
        </section>
        <PanelEquipo misionId={misionId} />
      </div>
    </main>
  );
}
