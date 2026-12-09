"use client";

import { useCallback, useEffect, useState } from "react";
import { consultarMision, type MisionGraphQL } from "../lib/consultas";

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
    <section aria-labelledby="titulo-mision-gql" style={{ margin: "1rem 0 1.5rem" }}>
      <h2 id="titulo-mision-gql">{mision.nombre}</h2>
      <p>Lugar: {mision.lugar.nombre}</p>
      <button
        type="button"
        onClick={() => setBriefingAbierto((abierto) => !abierto)}
        aria-expanded={briefingAbierto}
      >
        {briefingAbierto ? "Ocultar briefing" : "Ver briefing de la misión"}
      </button>

      {briefingAbierto && (
        <div
          role="dialog"
          aria-label={`Briefing de ${mision.nombre}`}
          style={{
            marginTop: "0.75rem",
            padding: "1rem",
            border: "1px solid var(--color-borde-fuerte, #6d897a)",
            borderRadius: "var(--radio-md, 8px)",
          }}
        >
          <p style={{ marginTop: 0 }}>
            <strong>Sector:</strong> {mision.lugar.nombre}
          </p>
          <p>
            <strong>Condiciones:</strong> escuadrón de hasta 4 héroes únicos respetando el
            presupuesto de créditos de la misión.
          </p>
          <p>
            <strong>Fórmula de potencia:</strong> promedio de (fuerza + inteligencia + velocidad) /
            3 por cada integrante, sumado y redondeado al final.
          </p>
          <h3>Héroes sugeridos por rol ({mision.heroes.length})</h3>
          <ul>
            {mision.heroes.map((h) => (
              <li key={h.id}>
                #{h.id} {h.nombre} · {h.rol}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
