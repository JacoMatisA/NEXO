import { Suspense } from "react";
import type { Heroe } from "../../../../packages/dominio/tipos";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { obtenerHeroes } from "../../lib/servicios";

export const dynamic = "force-dynamic";

async function cargarTodosLosHeroes(): Promise<Heroe[]> {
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

// Catálogo completo. Componente de servidor (SSR): recorre las páginas con obtenerHeroes
// y pasa los héroes al componente cliente para filtrar.
export default async function Catalogo() {
  const heroes = await cargarTodosLosHeroes();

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
