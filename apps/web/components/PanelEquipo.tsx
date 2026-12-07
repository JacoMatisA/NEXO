"use client";

import { useState, type FormEvent } from "react";
import { useEquipo } from "../context/equipo";
import { crearEquipo, type Equipo } from "../lib/servicios";
import { Pendiente } from "./Pendiente";

type Props = {
  misionId: number;
};

// Panel lateral de la formación: el equipo actual, sus cifras y el botón para guardar.
export function PanelEquipo({ misionId }: Props) {
  const { ids } = useEquipo();
  const [nombre, setNombre] = useState("");
  const [integrantesTexto, setIntegrantesTexto] = useState("1, 2, 3");
  const [token, setToken] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [creado, setCreado] = useState<Equipo | null>(null);

  async function enviarEquipo() {
    setGuardando(true);
    setError("");
    setCreado(null);
    const integrantes =
      ids.length > 0
        ? ids
        : integrantesTexto
            .split(",")
            .map((v) => Number(v.trim()))
            .filter((n) => Number.isInteger(n) && n > 0);
    try {
      const equipo = await crearEquipo(token.trim(), {
        nombre: nombre.trim(),
        integrantes,
      });
      setCreado(equipo);
    } catch (e: unknown) {
      const status =
        e instanceof Error && "status" in e ? ` (${(e as { status?: number }).status})` : "";
      setError(`${e instanceof Error ? e.message : String(e)}${status}`);
    } finally {
      setGuardando(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void enviarEquipo();
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes
      </p>
      <Pendiente pasos={[10, 6]} titulo="Puestos del escuadrón">
        Muestra los cuatro puestos con los héroes de ids y un botón para retirar cada uno. El
        reducer del paso 10 impide repetidos y un quinto integrante.
      </Pendiente>
      <form onSubmit={onSubmit}>
        <label>
          Nombre del equipo
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Mi equipo"
            required
          />
        </label>
        {ids.length === 0 && (
          <label>
            IDs de integrantes
            <input
              type="text"
              value={integrantesTexto}
              onChange={(e) => setIntegrantesTexto(e.target.value)}
              placeholder="1, 2, 3"
            />
          </label>
        )}
        <label>
          Token Bearer (temporal)
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Pega tu token de sesión"
          />
        </label>
        <button type="submit" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar equipo"}
        </button>
      </form>
      {guardando && <p role="status">Enviando equipo…</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={enviarEquipo}>
            Reintentar
          </button>
        </div>
      )}
      {creado && (
        <p role="status">
          Equipo guardado: #{creado.id} · {creado.nombre} · coste {creado.coste} · potencia{" "}
          {creado.potencia}
        </p>
      )}
    </aside>
  );
}
