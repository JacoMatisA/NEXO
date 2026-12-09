import Link from "next/link";
import { notFound } from "next/navigation";
import { resumirEquipo } from "../../../../../packages/dominio/resumir";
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

  const resumen = resumirEquipo([heroe]);
  const estadisticas = {
    Fuerza: heroe.fuerza,
    Inteligencia: heroe.inteligencia,
    Velocidad: heroe.velocidad,
  };

  const estiloRetrato = heroe.arte
    ? {
        backgroundImage: `url('${heroe.arte.cuerpoCompleto ?? heroe.arte.retrato}')`,
        backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
        backgroundPosition: `${
          heroe.arte.columnas > 1 ? (heroe.arte.columna / (heroe.arte.columnas - 1)) * 100 : 0
        }% ${heroe.arte.filas > 1 ? (heroe.arte.fila / (heroe.arte.filas - 1)) * 100 : 0}%`,
        backgroundRepeat: "no-repeat",
      }
    : null;

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">Expediente #{heroe.id}</p>
      <h1>{heroe.nombre}</h1>
      {estiloRetrato && (
        <div
          role="img"
          aria-label={`Ilustración de ${heroe.nombre}`}
          style={{
            width: "160px",
            height: "200px",
            margin: "1rem 0",
            borderRadius: "8px",
            ...estiloRetrato,
          }}
        />
      )}
      <p>
        <strong>Rol:</strong> {heroe.rol} · <strong>Coste:</strong> {heroe.coste} créditos ·{" "}
        <strong>Potencia individual:</strong> {resumen.potencia} pts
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
