"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import type { Mision } from "../../../../packages/dominio/tipos";
import { useSesion } from "../../context/sesion";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { API_NEXO } from "../../lib/config";
import { crearMision, type MisionCreada } from "../../lib/operaciones";
import { clasificarErrorApi } from "../../lib/respuestaEquipo";

// Las misiones 1 a 6 son las predeterminadas; a partir de 7 son creadas por coordinación.
const ULTIMA_MISION_BASE = 6;

const LUGARES_DISPONIBLES = [
  { id: 1, nombre: "Puerto Cristal" },
  { id: 2, nombre: "Bosque Vertical" },
  { id: 3, nombre: "Distrito Orbital" },
];

const ROLES_DISPONIBLES = ["Vanguardia", "Control", "Soporte", "Asalto", "Estratega"];

const misionSchema = z.object({
  nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres"),
  lugarId: z.coerce.number().int("Selecciona un lugar válido").min(1, "Selecciona un lugar"),
  presupuesto: z.coerce
    .number()
    .int("El presupuesto debe ser un número entero")
    .min(1, "El presupuesto mínimo es 1")
    .max(1000, "El presupuesto máximo es 1000"),
  objetivo: z.coerce
    .number()
    .int("El objetivo debe ser un número entero")
    .min(1, "El objetivo mínimo es 1")
    .max(400, "El objetivo máximo es 400"),
  rolesRequeridos: z
    .array(z.string().trim().min(1))
    .min(1, "Selecciona al menos un rol requerido")
    .refine((roles) => new Set(roles).size === roles.length, "Los roles no deben repetirse"),
});

type ErroresCampo = Partial<
  Record<"nombre" | "lugarId" | "presupuesto" | "objetivo" | "rolesRequeridos", string>
>;

function extraerMisiones(datos: unknown): Mision[] {
  if (typeof datos !== "object" || datos === null || !("misiones" in datos)) return [];
  const lista = (datos as { misiones?: unknown }).misiones;
  if (!Array.isArray(lista)) return [];

  const resultado: Mision[] = [];
  for (const item of lista) {
    if (typeof item !== "object" || item === null) continue;
    const reg = item as Record<string, unknown>;
    if (typeof reg.id !== "number" || typeof reg.nombre !== "string") continue;
    resultado.push({
      id: reg.id,
      nombre: reg.nombre,
      presupuesto: typeof reg.presupuesto === "number" ? reg.presupuesto : 0,
      objetivo: typeof reg.objetivo === "number" ? reg.objetivo : 0,
      rolesRequeridos: Array.isArray(reg.rolesRequeridos)
        ? reg.rolesRequeridos.filter((r): r is string => typeof r === "string")
        : [],
    });
  }
  return resultado;
}

// Vista de coordinación. La cabecera solo enlaza aquí si el rol es coordinador, pero
// la API verifica el permiso: un operador que entre por la URL recibe 403.
export default function Coordinacion() {
  const { sesion, limpiarSesion } = useSesion();
  const [nombre, setNombre] = useState("");
  const [lugarId, setLugarId] = useState("1");
  const [presupuesto, setPresupuesto] = useState("120");
  const [objetivo, setObjetivo] = useState("200");
  const [rolesSeleccionados, setRolesSeleccionados] = useState<string[]>(["Vanguardia", "Control"]);
  const [erroresCampo, setErroresCampo] = useState<ErroresCampo>({});
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");
  const [accesoDenegado, setAccesoDenegado] = useState(false);
  const [misionCreada, setMisionCreada] = useState<MisionCreada | null>(null);

  // Lista completa de misiones traída desde la API
  const [misiones, setMisiones] = useState<Mision[]>([]);
  const [cargandoMisiones, setCargandoMisiones] = useState(true);
  const [errorMisiones, setErrorMisiones] = useState("");

  useEffect(() => {
    let activo = true;
    cargarCatalogoServidor(API_NEXO)
      .then((datos) => {
        if (!activo) return;
        setMisiones(extraerMisiones(datos));
        setErrorMisiones("");
      })
      .catch((err: unknown) => {
        if (!activo) return;
        setErrorMisiones(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (activo) setCargandoMisiones(false);
      });
    return () => {
      activo = false;
    };
  }, []);
  
  const misionesBase = misiones.filter((mision) => mision.id <= ULTIMA_MISION_BASE);
  const misionesCoordinador = misiones.filter((mision) => mision.id > ULTIMA_MISION_BASE);
  const misionesVisibles = misionesCoordinador;

  function alternarRol(rol: string) {
    setRolesSeleccionados((actuales) =>
      actuales.includes(rol) ? actuales.filter((r) => r !== rol) : [...actuales, rol]
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErroresCampo({});
    setErrorServidor("");
    setAccesoDenegado(false);
    setMisionCreada(null);

    const validacion = misionSchema.safeParse({
      nombre,
      lugarId,
      presupuesto,
      objetivo,
      rolesRequeridos: rolesSeleccionados,
    });

    if (!validacion.success) {
      const nuevosErrores: ErroresCampo = {};
      for (const issue of validacion.error.issues) {
        const campo = issue.path[0] as keyof ErroresCampo | undefined;
        if (campo && !nuevosErrores[campo]) {
          nuevosErrores[campo] = issue.message;
        }
      }
      setErroresCampo(nuevosErrores);
      return;
    }

    if (!sesion?.token) {
      setErrorServidor("Debes iniciar sesión con una cuenta coordinadora para publicar misiones.");
      return;
    }

    setEnviando(true);
    try {
      const creada = await crearMision(sesion.token, validacion.data);
      setMisionCreada(creada);
      setNombre("");
      setMisiones((actuales) => [
        ...actuales,
        {
          id: creada.id,
          nombre: creada.nombre,
          presupuesto: creada.presupuesto,
          objetivo: creada.objetivo,
          rolesRequeridos: creada.rolesRequeridos,
        },
      ]);
    } catch (err: unknown) {
      const clasificado = clasificarErrorApi(err);
      if (clasificado.tipo === "http" && clasificado.status === 401) {
        limpiarSesion();
        setErrorServidor("Sesión expirada (401). Vuelve a iniciar sesión.");
      } else if (clasificado.tipo === "http" && clasificado.status === 403) {
        setAccesoDenegado(true);
        setErrorServidor(
          "Acceso denegado (403): tu cuenta no tiene permisos de coordinador para publicar misiones."
        );
      } else {
        setErrorServidor(clasificado.mensaje);
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>

      {!sesion ? (
        <p>
          Inicia sesión en <Link href="/ingresar">/ingresar</Link> con tu cuenta coordinadora para
          publicar nuevas misiones.
        </p>
      ) : (
        <p>
          Sesión activa: <strong>{sesion.usuario.usuario}</strong> ({sesion.usuario.rol})
        </p>
      )}

      {accesoDenegado && (
        <div role="alert" style={{ marginBottom: "1rem" }}>
          <strong>Acceso denegado (403)</strong>
          <p>{errorServidor}</p>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate>
        <div>
          <label htmlFor="mision-nombre">Nombre de la misión</label>
          <input
            id="mision-nombre"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Defensa del nodo norte"
            aria-invalid={Boolean(erroresCampo.nombre)}
            required
          />
          {erroresCampo.nombre && <p role="alert">{erroresCampo.nombre}</p>}
        </div>

        <div>
          <label htmlFor="mision-lugar">Lugar</label>
          <select
            id="mision-lugar"
            value={lugarId}
            onChange={(e) => setLugarId(e.target.value)}
            aria-invalid={Boolean(erroresCampo.lugarId)}
          >
            {LUGARES_DISPONIBLES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nombre}
              </option>
            ))}
          </select>
          {erroresCampo.lugarId && <p role="alert">{erroresCampo.lugarId}</p>}
        </div>

        <div>
          <label htmlFor="mision-presupuesto">Presupuesto (1 a 1000)</label>
          <input
            id="mision-presupuesto"
            type="number"
            min={1}
            max={1000}
            value={presupuesto}
            onChange={(e) => setPresupuesto(e.target.value)}
            aria-invalid={Boolean(erroresCampo.presupuesto)}
            required
          />
          {erroresCampo.presupuesto && <p role="alert">{erroresCampo.presupuesto}</p>}
        </div>

        <div>
          <label htmlFor="mision-objetivo">Objetivo de potencia (1 a 400)</label>
          <input
            id="mision-objetivo"
            type="number"
            min={1}
            max={400}
            value={objetivo}
            onChange={(e) => setObjetivo(e.target.value)}
            aria-invalid={Boolean(erroresCampo.objetivo)}
            required
          />
          {erroresCampo.objetivo && <p role="alert">{erroresCampo.objetivo}</p>}
        </div>

        <fieldset>
          <legend>Roles requeridos (sin repetir)</legend>
          {ROLES_DISPONIBLES.map((rol) => (
            <label
              key={rol}
              style={{ display: "inline-flex", gap: "0.35rem", marginRight: "1rem" }}
            >
              <input
                type="checkbox"
                checked={rolesSeleccionados.includes(rol)}
                onChange={() => alternarRol(rol)}
              />
              {rol}
            </label>
          ))}
          {erroresCampo.rolesRequeridos && <p role="alert">{erroresCampo.rolesRequeridos}</p>}
        </fieldset>

        <button type="submit" className="boton-primario" disabled={enviando}>
          {enviando ? "Publicando…" : "Publicar misión"}
        </button>
      </form>

      {enviando && <p role="status">Enviando misión…</p>}

      {!accesoDenegado && errorServidor && (
        <div role="alert">
          <p>{errorServidor}</p>
        </div>
      )}

      {misionCreada && (
        <div role="status">
          <p>
            Misión publicada:{" "}
            <strong>
              #{misionCreada.id} · {misionCreada.nombre}
            </strong>{" "}
            (presupuesto {misionCreada.presupuesto}, objetivo {misionCreada.objetivo}, roles:{" "}
            {misionCreada.rolesRequeridos.join(", ")}).
          </p>
          <Link href="/">Ver en campaña</Link>
        </div>
      )}

      <section aria-labelledby="titulo-misiones-coordinador" style={{ marginTop: "2.5rem" }}>
        <p className="kicker">Misiones registradas</p>
        <h2 id="titulo-misiones-coordinador">
          Misiones de coordinación ({misionesVisibles.length} creadas · {misionesBase.length}{" "}
          predeterminadas)
        </h2>

        {cargandoMisiones && <p role="status">Cargando misiones…</p>}
        {errorMisiones && (
          <div role="alert">
            <p>{errorMisiones}</p>
          </div>
        )}

        {!cargandoMisiones && misionesVisibles.length === 0 ? (
          <p>Aún no hay misiones creadas desde coordinación.</p>
        ) : (
          <ul>
            {misionesVisibles.map((mision) => (
              <li key={mision.id} className="superficie" style={{ marginBottom: "0.75rem" }}>
                <strong>
                  #{mision.id} · {mision.nombre}
                </strong>{" "}
                · Presupuesto: {mision.presupuesto} créditos · Potencia mínima: {mision.objetivo}{" "}
                pts · Roles: {mision.rolesRequeridos.join(", ") || "Libre"}{" "}
                <Link href={`/formacion/${mision.id}`}>Abrir formación ↗</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
