"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { normalizarIds } from "../../../../packages/dominio/normalizarIds";
import { useSesion } from "../../context/sesion";
import {
  actualizarAsignacion,
  actualizarEquipo,
  crearAsignacion,
  crearEquipo,
  eliminarAsignacion,
  eliminarEquipo,
  listarAsignaciones,
  listarEquipos,
  obtenerAsignacion,
  obtenerEquipo,
  reemplazarAsignacion,
  reemplazarEquipo,
  type Asignacion,
  type Equipo,
} from "../../lib/operaciones";

function formatearError(e: unknown): string {
  const status = e instanceof Error && "status" in e ? (e as { status?: number }).status : undefined;
  const base = e instanceof Error ? e.message : String(e);
  if (status === 400) return `Datos inválidos (400): ${base}`;
  if (status === 401) return `Sesión no autorizada (401): ${base}`;
  if (status === 403) return `Acceso denegado (403): ${base}`;
  if (status === 404) return `No encontrado (404): ${base}`;
  if (status === 409) return `Conflicto (409): ${base}`;
  return status ? `${base} (${status})` : base;
}

function parsearIds(texto: string): number[] {
  return texto
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
}

export default function MisEquipos() {
  const { sesion, limpiarSesion } = useSesion();
  const [tokenManual, setTokenManual] = useState("");
  const token = sesion?.token ?? tokenManual.trim();

  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const [detalleEquipo, setDetalleEquipo] = useState<Equipo | null>(null);
  const [detalleAsignacion, setDetalleAsignacion] = useState<Asignacion | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  // Formularios
  const [nombreEquipo, setNombreEquipo] = useState("");
  const [idsEquipo, setIdsEquipo] = useState("1, 2, 3");
  const [importacionTexto, setImportacionTexto] = useState('[2, "2", 0, -3, 1.5, true, 2, 9]');
  const [idsImportados, setIdsImportados] = useState<number[] | null>(null);
  const [errorImportacion, setErrorImportacion] = useState("");
  const [asigEquipoId, setAsigEquipoId] = useState("");
  const [asigMisionId, setAsigMisionId] = useState("1");

  function onImportarSeleccion(e: FormEvent) {
    e.preventDefault();
    setErrorImportacion("");
    try {
      const parsed: unknown = JSON.parse(importacionTexto);
      const limpios = normalizarIds(parsed);
      setIdsImportados(limpios);
      if (limpios.length > 0) {
        setIdsEquipo(limpios.join(", "));
      }
    } catch {
      setIdsImportados(null);
      setErrorImportacion("JSON inválido: ingresa un array como [2, 9]");
    }
  }

  const recargarListas = useCallback(async () => {
    if (!token) return;
    setCargando(true);
    setError("");
    try {
      const [eqs, asigs] = await Promise.all([listarEquipos(token), listarAsignaciones(token)]);
      setEquipos(eqs);
      setAsignaciones(asigs);
    } catch (e: unknown) {
      if (e instanceof Error && "status" in e && (e as { status?: number }).status === 401) {
        limpiarSesion();
      }
      setError(formatearError(e));
    } finally {
      setCargando(false);
    }
  }, [token, limpiarSesion]);

  useEffect(() => {
    const tokenActivo = sesion?.token;
    if (!tokenActivo) return;
    let activo = true;
    Promise.all([listarEquipos(tokenActivo), listarAsignaciones(tokenActivo)])
      .then(([eqs, asigs]) => {
        if (!activo) return;
        setEquipos(eqs);
        setAsignaciones(asigs);
        setError("");
      })
      .catch((e: unknown) => {
        if (!activo) return;
        if (e instanceof Error && "status" in e && (e as { status?: number }).status === 401) {
          limpiarSesion();
        }
        setError(formatearError(e));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [sesion?.token, limpiarSesion]);

  async function ejecutarOperacion(accion: () => Promise<void>, mensajeExito: string) {
    if (!token) {
      setError("Necesitas un token válido o iniciar sesión.");
      return;
    }
    setError("");
    setAviso("");
    try {
      await accion();
      setAviso(mensajeExito);
      await recargarListas();
    } catch (e: unknown) {
      if (e instanceof Error && "status" in e && (e as { status?: number }).status === 401) {
        limpiarSesion();
      }
      setError(formatearError(e));
    }
  }

  function onCrearEquipo(e: FormEvent) {
    e.preventDefault();
    void ejecutarOperacion(async () => {
      await crearEquipo(token, {
        nombre: nombreEquipo.trim(),
        integrantes: parsearIds(idsEquipo),
      });
      setNombreEquipo("");
    }, "Equipo creado.");
  }

  function onCrearAsignacion(e: FormEvent) {
    e.preventDefault();
    void ejecutarOperacion(async () => {
      await crearAsignacion(token, {
        equipoId: Number(asigEquipoId),
        misionId: Number(asigMisionId),
      });
    }, "Asignación creada.");
  }

  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos y asignaciones</h1>

      {!sesion && (
        <section aria-label="Autenticación temporal">
          <p>
            No hay sesión iniciada. Puedes <Link href="/ingresar">ir a Ingresar</Link> o pegar un
            token temporal para probar las operaciones REST:
          </p>
          <input
            type="password"
            aria-label="Token Bearer"
            placeholder="Pega tu token Bearer"
            value={tokenManual}
            onChange={(e) => setTokenManual(e.target.value)}
          />
          <button type="button" onClick={() => void recargarListas()} disabled={!token || cargando}>
            Cargar listas
          </button>
        </section>
      )}

      {cargando && <p role="status">Consultando la API…</p>}
      {aviso && <p role="status">{aviso}</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void recargarListas()}>
            Reintentar
          </button>
        </div>
      )}

      <section aria-labelledby="titulo-importar">
        <h2 id="titulo-importar">Importar selección (JSON)</h2>
        <form onSubmit={onImportarSeleccion}>
          <input
            type="text"
            aria-label="Selección JSON de IDs"
            value={importacionTexto}
            onChange={(e) => setImportacionTexto(e.target.value)}
          />
          <button type="submit">Normalizar selección</button>
        </form>
        {errorImportacion && <p role="alert">{errorImportacion}</p>}
        {idsImportados !== null && (
          <p role="status">
            IDs válidos importados: {idsImportados.length > 0 ? `[${idsImportados.join(", ")}]` : "[] (ninguno válido)"}
          </p>
        )}
      </section>

      <section aria-labelledby="titulo-equipos">
        <h2 id="titulo-equipos">Equipos ({equipos.length})</h2>
        <form onSubmit={onCrearEquipo}>
          <input
            type="text"
            aria-label="Nombre del equipo"
            placeholder="Nombre del equipo"
            value={nombreEquipo}
            onChange={(e) => setNombreEquipo(e.target.value)}
            required
          />
          <input
            type="text"
            aria-label="IDs de integrantes"
            placeholder="1, 2, 3"
            value={idsEquipo}
            onChange={(e) => setIdsEquipo(e.target.value)}
            required
          />
          <button type="submit">Crear equipo</button>
        </form>

        {equipos.length === 0 ? (
          <p>No hay equipos cargados.</p>
        ) : (
          <ul>
            {equipos.map((eq) => (
              <li key={eq.id}>
                <strong>
                  #{eq.id} {eq.nombre}
                </strong>{" "}
                · integrantes [{eq.integrantes.join(", ")}] · coste {eq.coste} · potencia{" "}
                {eq.potencia}{" "}
                <button
                  type="button"
                  onClick={() =>
                    void ejecutarOperacion(async () => {
                      const d = await obtenerEquipo(token, eq.id);
                      setDetalleEquipo(d);
                    }, `Detalle de equipo #${eq.id} cargado.`)
                  }
                >
                  Consultar
                </button>{" "}
                <button
                  type="button"
                  onClick={() =>
                    void ejecutarOperacion(
                      async () => {
                        await actualizarEquipo(token, eq.id, { nombre: `${eq.nombre} (editado)` });
                      },
                      `Equipo #${eq.id} actualizado (PATCH).`
                    )
                  }
                >
                  Renombrar (PATCH)
                </button>{" "}
                <button
                  type="button"
                  onClick={() =>
                    void ejecutarOperacion(
                      async () => {
                        await reemplazarEquipo(token, eq.id, {
                          nombre: `${eq.nombre} (PUT)`,
                          integrantes: eq.integrantes,
                        });
                      },
                      `Equipo #${eq.id} reemplazado (PUT).`
                    )
                  }
                >
                  Reemplazar (PUT)
                </button>{" "}
                <button
                  type="button"
                  onClick={() =>
                    void ejecutarOperacion(async () => {
                      await eliminarEquipo(token, eq.id);
                    }, `Equipo #${eq.id} eliminado.`)
                  }
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        )}

        {detalleEquipo && (
          <p role="status">
            Detalle equipo #{detalleEquipo.id}: {detalleEquipo.nombre} · roles:{" "}
            {detalleEquipo.roles.join(", ")}
          </p>
        )}
      </section>

      <section aria-labelledby="titulo-asignaciones">
        <h2 id="titulo-asignaciones">Asignaciones ({asignaciones.length})</h2>
        <form onSubmit={onCrearAsignacion}>
          <input
            type="number"
            aria-label="ID de equipo"
            placeholder="ID de equipo"
            value={asigEquipoId}
            onChange={(e) => setAsigEquipoId(e.target.value)}
            required
          />
          <input
            type="number"
            aria-label="ID de misión"
            placeholder="ID de misión"
            value={asigMisionId}
            onChange={(e) => setAsigMisionId(e.target.value)}
            required
          />
          <button type="submit">Crear asignación</button>
        </form>

        {asignaciones.length === 0 ? (
          <p>No hay asignaciones cargadas.</p>
        ) : (
          <ul>
            {asignaciones.map((asig) => (
              <li key={asig.id}>
                <strong>Asignación #{asig.id}</strong> · equipo #{asig.equipoId} → misión #
                {asig.misionId}{" "}
                <button
                  type="button"
                  onClick={() =>
                    void ejecutarOperacion(async () => {
                      const d = await obtenerAsignacion(token, asig.id);
                      setDetalleAsignacion(d);
                    }, `Detalle de asignación #${asig.id} cargado.`)
                  }
                >
                  Consultar
                </button>{" "}
                <button
                  type="button"
                  onClick={() =>
                    void ejecutarOperacion(
                      async () => {
                        await actualizarAsignacion(token, asig.id, {
                          misionId: asig.misionId === 1 ? 2 : 1,
                        });
                      },
                      `Asignación #${asig.id} actualizada (PATCH).`
                    )
                  }
                >
                  Cambiar misión (PATCH)
                </button>{" "}
                <button
                  type="button"
                  onClick={() =>
                    void ejecutarOperacion(
                      async () => {
                        await reemplazarAsignacion(token, asig.id, {
                          equipoId: asig.equipoId,
                          misionId: asig.misionId,
                        });
                      },
                      `Asignación #${asig.id} reemplazada (PUT).`
                    )
                  }
                >
                  Reemplazar (PUT)
                </button>{" "}
                <button
                  type="button"
                  onClick={() =>
                    void ejecutarOperacion(async () => {
                      await eliminarAsignacion(token, asig.id);
                    }, `Asignación #${asig.id} eliminada.`)
                  }
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        )}

        {detalleAsignacion && (
          <p role="status">
            Detalle asignación #{detalleAsignacion.id}: equipo #{detalleAsignacion.equipoId} ·
            misión #{detalleAsignacion.misionId}
          </p>
        )}
      </section>
    </main>
  );
}
