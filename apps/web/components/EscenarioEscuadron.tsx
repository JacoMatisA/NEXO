"use client";

import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { cacheCatalogoPublico } from "../lib/cacheCatalogo";
import styles from "./EscenarioEscuadron.module.css";
import { resumirEquipo } from "../../../packages/dominio/resumir";

const PUESTOS = [0, 1, 2, 3];

function estiloCuerpoCompleto(arte: NonNullable<Heroe["arte"]>) {
  const imagen = arte.cuerpoCompleto ?? arte.retrato;
  const x = arte.columnas > 1 ? (arte.columna / (arte.columnas - 1)) * 100 : 0;
  const y = arte.filas > 1 ? (arte.fila / (arte.filas - 1)) * 100 : 0;
  return {
    backgroundImage: `url('${imagen}')`,
    backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
    backgroundPosition: `${x}% ${y}%`,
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

const reclutados = ids
       .map((id) => porId.get(id))
       .filter((h): h is Heroe => Boolean(h));
     const { coste } = resumirEquipo(reclutados);

  return (
    <section aria-label="Escenario del escuadrón" className={styles.escenario}>
      <div className={styles.barraSuperior}>
        <p className={styles.etiqueta}>Cuartel de operaciones</p>
        <div className={styles.acciones}>
          <span className={styles.etiqueta}>{ids.length}/4 unidades · Coste total: {coste} créditos</span>
          {ids.length > 0 && (
            <button type="button" onClick={() => despachar({ tipo: "vaciar" })}>
              Vaciar escuadrón
            </button>
          )}
        </div>
      </div>

      <div className={styles.plazas}>
        {PUESTOS.map((indice) => {
          const heroeId = ids[indice];
          const heroe = heroeId !== undefined ? porId.get(heroeId) : undefined;

          if (!heroe) {
            return (
              <div key={`vacio-${indice}`} className={styles.plazaVacia}>
                <span className={styles.circuloMas} aria-hidden="true">
                  +
                </span>
                <span className={styles.metaHeroe}>Reclutar unidad</span>
                <span className={styles.metaHeroe}>Plaza {indice + 1}</span>
                <div className={styles.plataforma} aria-hidden="true" />
              </div>
            );
          }

          return (
            <article key={`heroe-${heroe.id}`} className={styles.plazaActiva}>
              {heroe.arte && (
                <div
                  role="img"
                  aria-label={`Cuerpo completo de ${heroe.nombre}`}
                  className={styles.figura}
                  style={estiloCuerpoCompleto(heroe.arte)}
                />
              )}
              <div className={styles.plataforma} aria-hidden="true" />
              <strong className={styles.nombreHeroe}>{heroe.nombre}</strong>
              <span className={styles.metaHeroe}>
                {heroe.rol} · {heroe.coste} cr.
              </span>
              <button type="button" onClick={() => despachar({ tipo: "retirar", id: heroe.id })}>
                Retirar
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
