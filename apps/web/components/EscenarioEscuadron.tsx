"use client";

import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { cacheCatalogoPublico } from "../lib/cacheCatalogo";

const PUESTOS = [0, 1, 2, 3];

function estiloCuerpoCompleto(arte: NonNullable<Heroe["arte"]>) {
  const imagen = arte.cuerpoCompleto ?? arte.retrato;
  const x = arte.columnas > 1 ? (arte.columna / (arte.columnas - 1)) * 100 : 0;
  const y = arte.filas > 1 ? (arte.fila / (arte.filas - 1)) * 100 : 0;
  return {
    backgroundImage: `url('${imagen}')`,
    backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
    backgroundPosition: `${x}% ${y}%`,
    backgroundRepeat: "no-repeat",
  };
}

export function EscenarioEscuadron() {
  const { ids, despachar } = useEquipo();
  const [heroes, setHeroes] = useState<Heroe[]>([]);

  useEffect(() => {
    let activo = true;
    cacheCatalogoPublico
      .obtener()
      .then((lista) => {
        if (activo) setHeroes(lista);
      })
      .catch(() => {
        // El error de red ya se muestra en FiltrosCatalogo
      });
    return () => {
      activo = false;
    };
  }, []);

  const porId = new Map(heroes.map((h) => [h.id, h]));

  return (
    <section
      aria-label="Escenario del escuadrón"
      style={{
        margin: "1.25rem 0 1.75rem",
        padding: "1.25rem",
        borderRadius: "var(--radio-md, 8px)",
        border: "1px solid var(--color-borde-fuerte, #6d897a)",
        color: "#f4f7f5",
        backgroundImage:
          "linear-gradient(180deg, rgba(11, 20, 17, 0.72), rgba(11, 20, 17, 0.92)), url('https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/ciudad-misiones.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          flexWrap: "wrap",
          marginBottom: "1rem",
        }}
      >
        <h2 style={{ margin: 0 }}>Escenario del escuadrón ({ids.length} / 4)</h2>
        {ids.length > 0 && (
          <button type="button" onClick={() => despachar({ tipo: "vaciar" })}>
            Vaciar escuadrón
          </button>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "1rem",
        }}
      >
        {PUESTOS.map((indice) => {
          const heroeId = ids[indice];
          const heroe = heroeId !== undefined ? porId.get(heroeId) : undefined;

          if (!heroe) {
            return (
              <div
                key={`vacio-${indice}`}
                style={{
                  minHeight: "180px",
                  border: "1px dashed rgba(244, 247, 245, 0.4)",
                  borderRadius: "8px",
                  padding: "1rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  opacity: 0.8,
                }}
              >
                Puesto #{indice + 1} disponible
              </div>
            );
          }

          return (
            <article
              key={`heroe-${heroe.id}`}
              style={{
                border: "1px solid rgba(244, 247, 245, 0.35)",
                borderRadius: "8px",
                padding: "0.75rem",
                background: "rgba(11, 20, 17, 0.55)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.4rem",
                textAlign: "center",
              }}
            >
              {heroe.arte && (
                <div
                  role="img"
                  aria-label={`Cuerpo completo de ${heroe.nombre}`}
                  style={{
                    width: "96px",
                    height: "120px",
                    ...estiloCuerpoCompleto(heroe.arte),
                  }}
                />
              )}
              <strong>{heroe.nombre}</strong>
              <span style={{ fontSize: "0.85rem" }}>
                {heroe.rol} · {heroe.coste} créditos
              </span>
              <button
                type="button"
                onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
              >
                Retirar
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
