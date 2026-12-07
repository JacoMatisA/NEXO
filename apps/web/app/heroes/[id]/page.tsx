import Link from "next/link";
import { notFound } from "next/navigation";
import { rutaHeroe } from "../../../components/EnlaceHeroe";
import { obtenerHeroe } from "../../../lib/servicios";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta debe funcionar al abrirla o recargarla directamente.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const numId = Number(id);
  try {
    rutaHeroe(numId);
  } catch {
    notFound();
  }

  let heroe;
  try {
    heroe = await obtenerHeroe(numId);
  } catch (e: unknown) {
    if (e instanceof Error && "status" in e && (e as { status?: number }).status === 404) {
      notFound();
    }
    throw e;
  }

  const estadisticas = {
    Fuerza: heroe.fuerza,
    Inteligencia: heroe.inteligencia,
    Velocidad: heroe.velocidad,
  };

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">Expediente #{heroe.id}</p>
      <h1>{heroe.nombre}</h1>
      <p>
        {heroe.rol} · {heroe.coste} créditos
      </p>
      <h2>Estadísticas</h2>
      <ul>
        {Object.entries(estadisticas).map(([clave, valor]) => (
          <li key={clave}>
            {clave}: {valor}
          </li>
        ))}
      </ul>
    </main>
  );
}
