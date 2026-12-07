import Link from "next/link";

export default function NotFound() {
  return (
    <main className="pagina">
      <h1>Página no encontrada</h1>
      <p>La ruta solicitada no existe en NEXO.</p>
      <Link href="/catalogo">← Volver al catálogo</Link>
    </main>
  );
}
