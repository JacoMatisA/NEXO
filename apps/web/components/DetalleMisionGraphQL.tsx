"use client";

import { useCallback, useEffect, useState } from "react";
import { consultarMision, type MisionGraphQL } from "../lib/consultas";
import styles from "./DetalleMisionGraphQL.module.css";

export function DetalleMisionGraphQL({ misionId }: { misionId: number }) {
  const [mision, setMision] = useState<MisionGraphQL | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [briefingAbierto, setBriefingAbierto] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      const datos = await consultarMision(misionId);
      setMision(datos);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCargando(false);
    }
  }, [misionId]);

  useEffect(() => {
    let activo = true;
    consultarMision(misionId)
      .then((datos) => {
        if (!activo) return;
        setMision(datos);
        setError("");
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
  }, [misionId]);

  if (cargando) return <p role="status">Cargando detalle de misión (GraphQL)…</p>;
  if (error) {
    return (
      <div role="alert">
        <p>Error GraphQL al consultar misión: {error}</p>
        <button type="button" onClick={() => void cargar()}>
          Reintentar
        </button>
      </div>
    );
  }
  if (!mision) return <p>Misión no encontrada.</p>;

  return (
    <section aria-labelledby="titulo-mision-gql">
      <div className={styles.barra}>
        <p id="titulo-mision-gql" className={styles.resumenLinea}>
          Sector: <strong>{mision.lugar.nombre}</strong> · {mision.heroes.length} héroes sugeridos
          por GraphQL
        </p>
        <button
          type="button"
          onClick={() => setBriefingAbierto((abierto) => !abierto)}
          aria-expanded={briefingAbierto}
        >
          {briefingAbierto ? "Cerrar briefing ×" : "Objetivo y condiciones ↗"}
        </button>
      </div>

      {briefingAbierto && (
        <div
          role="dialog"
          aria-label={`Expediente de ${mision.nombre}`}
          className={styles.dialogo}
        >
          <div className={styles.banner}>
            <div>
              <p className="kicker">Expediente de misión / {String(misionId).padStart(2, "0")}</p>
              <h3>{mision.nombre}</h3>
              <p className={styles.resumenLinea}>{mision.lugar.nombre} · Ciudad Nexo</p>
            </div>
            <button type="button" onClick={() => setBriefingAbierto(false)}>
              Cerrar ×
            </button>
          </div>

          <div className={styles.cuerpo}>
            <p className={styles.resumenLinea}>
              <strong>Condiciones para completar la misión:</strong> elige de 2 a 4 héroes únicos,
              respeta el presupuesto máximo de créditos, cubre los roles obligatorios y supera la
              potencia mínima.
            </p>

            <details className={styles.formula}>
              <summary>¿Cómo se calcula la potencia?</summary>
              <p className={styles.resumenLinea}>
                Cada héroe aporta el promedio de (fuerza + inteligencia + velocidad) / 3; la
                potencia del escuadrón suma todos los integrantes y se redondea al final.
              </p>
            </details>

            <div>
              <p className="kicker">Héroes sugeridos por rol ({mision.heroes.length})</p>
              <ul className={styles.listaSugeridos}>
                {mision.heroes.map((h) => (
                  <li key={h.id} className={styles.chipSugerido}>
                    #{h.id} {h.nombre} · {h.rol}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
