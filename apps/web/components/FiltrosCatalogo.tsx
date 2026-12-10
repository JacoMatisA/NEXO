"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { cacheCatalogoPublico } from "../lib/cacheCatalogo";
import styles from "./FiltrosCatalogo.module.css";
import { TarjetaHeroe } from "./TarjetaHeroe";

export function FiltrosCatalogo({ heroes: heroesIniciales }: { heroes?: Heroe[] }) {
  const searchParams = useSearchParams();
  const { ids, despachar } = useEquipo();
  const [heroes, setHeroes] = useState<Heroe[]>(heroesIniciales ?? []);
  const [cargando, setCargando] = useState(!heroesIniciales);
  const [error, setError] = useState("");
  const [ultimaCargaMs, setUltimaCargaMs] = useState<number | null>(null);
  // Estado de filtros (inicializado desde la URL)
  const [nombre, setNombre] = useState(() => searchParams.get("nombre") ?? "");
  const [rol, setRol] = useState(() => searchParams.get("rol") ?? "");

  const cargarDesdeCache = useCallback(async (forzarInvalidacion: boolean) => {
    setCargando(true);
    setError("");
    const inicio = performance.now();
    try {
      if (forzarInvalidacion) {
        cacheCatalogoPublico.invalidar();
      }
      const lista = await cacheCatalogoPublico.obtener();
      setHeroes(lista);
      setUltimaCargaMs(Number((performance.now() - inicio).toFixed(1)));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (heroesIniciales) return;
    let activo = true;
    const inicio = performance.now();
    cacheCatalogoPublico
      .obtener()
      .then((lista) => {
        if (!activo) return;
        setHeroes(lista);
        setError("");
        setUltimaCargaMs(Number((performance.now() - inicio).toFixed(1)));
      })
      .catch((e: unknown) => {
        if (!activo) return;
        setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [heroesIniciales]);

  // Filtrado y URL compartible
  const rolesDisponibles = [...new Set(heroes.map((h) => h.rol))];
  const visibles = filtrarHeroes(heroes, nombre).filter(
    (h) => !rol || h.rol.toLocaleLowerCase() === rol.toLocaleLowerCase()
  );

  const consulta = serializarFiltros(nombre, rol);
  const enlace = `/catalogo?${consulta}`;

  return (
    <section aria-label="Filtros y listado del catálogo">
      <div className={styles.encabezado}>
        <div>
          <p className="kicker">02 / El escuadrón</p>
          <h2 style={{ margin: 0 }}>Arsenal de héroes</h2>
        </div>
        <p className={styles.meta}>
          {visibles.length} / {heroes.length} agentes
          {ultimaCargaMs !== null ? ` · ${ultimaCargaMs} ms` : ""}
        </p>
      </div>

      {/* Barra de búsqueda y select de rol */}
      <div className={styles.controles}>
        <input
          type="search"
          aria-label="Buscar héroe por nombre"
          placeholder="Buscar por nombre..."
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
        <button
          type="button"
          onClick={() => void cargarDesdeCache(true)}
          disabled={cargando}
        >
          {cargando ? "Actualizando…" : "Actualizar"}
        </button>
        <a href={enlace}>Compartir filtros</a>
      </div>

      {/* Botones rápidos por rol */}
      <div className={styles.chips} role="group" aria-label="Filtrar rápido por rol">
        <button
          type="button"
          className={`${styles.chip} ${rol === "" ? styles.chipActivo : ""}`}
          onClick={() => setRol("")}
        >
          Todos
        </button>
        {rolesDisponibles.map((r) => (
          <button
            key={r}
            type="button"
            className={`${styles.chip} ${rol === r ? styles.chipActivo : ""}`}
            onClick={() => setRol(r)}
          >
            {r}
          </button>
        ))}
      </div>

      {cargando && <p role="status">Cargando catálogo…</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void cargarDesdeCache(false)}>
            Reintentar
          </button>
        </div>
      )}
      {/* Listado de tarjetas */}
      {!cargando && visibles.length === 0 ? (
        <p>Sin héroes</p>
      ) : (
        <div className={styles.grid}>
          {visibles.map((heroe) => {
            const seleccionada = ids.includes(heroe.id);
            return (
              <TarjetaHeroe
                key={heroe.id}
                heroe={heroe}
                seleccionada={seleccionada}
                lleno={ids.length >= 4}
                onAlternar={(h) =>
                  despachar(
                    seleccionada ? { tipo: "retirar", id: h.id } : { tipo: "añadir", id: h.id }
                  )
                }
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
