"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";

export function FiltrosCatalogo({ heroes = [] }: { heroes?: Heroe[] }) {
  const searchParams = useSearchParams();
  const [nombre, setNombre] = useState(() => searchParams.get("nombre") ?? "");
  const [rol, setRol] = useState(() => searchParams.get("rol") ?? "");

  const rolesDisponibles = [...new Set(heroes.map((h) => h.rol))];
  const visibles = filtrarHeroes(heroes, nombre).filter(
    (h) => !rol || h.rol.toLocaleLowerCase() === rol.toLocaleLowerCase()
  );

  const consulta = serializarFiltros(nombre, rol);
  const enlace = `/catalogo?${consulta}`;

  return (
    <section aria-label="Filtros y listado del catálogo">
      <div>
        <input
          type="search"
          aria-label="Buscar héroe por nombre"
          placeholder="Buscar héroe..."
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <select
          aria-label="Filtrar por rol"
          value={rol}
          onChange={(e) => setRol(e.target.value)}
        >
          <option value="">Todos los roles</option>
          {rolesDisponibles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <a href={enlace}>Compartir filtros</a>
      </div>

      <p>{visibles.length} héroes disponibles</p>

      {visibles.length === 0 ? (
        <p>Sin héroes</p>
      ) : (
        <div className="catalogo">
          {visibles.map((heroe) => (
            <TarjetaHeroe key={heroe.id} heroe={heroe} />
          ))}
        </div>
      )}
    </section>
  );
}
