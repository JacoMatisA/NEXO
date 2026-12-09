"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { useSesion } from "../../context/sesion";
import { crearMision, type MisionCreada } from "../../lib/operaciones";
import { clasificarErrorApi } from "../../lib/respuestaEquipo";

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

type ErroresCampo = Partial<Record<"nombre" | "lugarId" | "presupuesto" | "objetivo" | "rolesRequeridos", string>>;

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
            <label key={rol} style={{ display: "inline-flex", gap: "0.35rem", marginRight: "1rem" }}>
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
            Misión publicada: <strong>#{misionCreada.id} · {misionCreada.nombre}</strong> (presupuesto{" "}
            {misionCreada.presupuesto}, objetivo {misionCreada.objetivo}, roles:{" "}
            {misionCreada.rolesRequeridos.join(", ")}).
          </p>
          <Link href="/">Ver en campaña</Link>
        </div>
      )}
    </main>
  );
}
