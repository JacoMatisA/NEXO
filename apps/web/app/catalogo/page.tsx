import { Suspense } from "react";
import type { Heroe } from "../../../../packages/dominio/tipos";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { API_NEXO } from "../../lib/config";

export const dynamic = "force-dynamic";

// Catálogo completo. Componente de servidor (SSR): carga los datos en cada petición
// con cache: "no-store" y pasa los héroes al componente cliente para filtrar.
export default async function Catalogo() {
  const datos = (await cargarCatalogoServidor(API_NEXO)) as { heroes?: Heroe[] };
  const heroes = Array.isArray(datos?.heroes) ? datos.heroes : [];

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <Suspense fallback={<p role="status">Cargando filtros…</p>}>
        <FiltrosCatalogo heroes={heroes} />
      </Suspense>
    </main>
  );
}
