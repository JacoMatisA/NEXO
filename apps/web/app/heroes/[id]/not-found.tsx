import Link from "next/link";

export default function HeroeNoEncontrado() {
  return (
    <main className="pagina">
      <h1>Héroe no encontrado</h1>
      <p>El identificador de héroe no es válido o no existe en el catálogo.</p>
      <Link href="/catalogo">← Volver al catálogo</Link>
    </main>
  );
}
