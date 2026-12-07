import Link from "next/link";

// Página informativa estática (SSG): se prerrenderiza en build sin JavaScript cliente.
export default function InfoNexo() {
  return (
    <main className="pagina">
      <p className="kicker">Arquitectura de NEXO</p>
      <h1>Cómo funciona la central</h1>
      <p>
        NEXO combina distintas estrategias de renderizado según la necesidad de cada vista:
      </p>
      <ul>
        <li>
          <strong>SSG (Estático):</strong> esta página informativa (<code>/info</code>) se genera
          en compilación y no hidrata JavaScript propio.
        </li>
        <li>
          <strong>SSR + RSC (Servidor):</strong> el <Link href="/catalogo">catálogo</Link> consulta
          la API en el servidor con <code>cache: &quot;no-store&quot;</code>, entrega los héroes en
          el HTML inicial y solo hidrata el componente cliente de filtros.
        </li>
        <li>
          <strong>CSR (Cliente):</strong> el planificador de formación (
          <Link href="/formacion/1">/formacion/1</Link>) gestiona la selección interactiva del
          equipo en el navegador.
        </li>
      </ul>
    </main>
  );
}
