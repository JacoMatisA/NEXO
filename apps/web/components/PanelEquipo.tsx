"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { cacheCatalogoPublico } from "../lib/cacheCatalogo";
import { asignarEquipo, type AsignacionGraphQL } from "../lib/consultas";
import {
  equipoFormSchema,
  leerFormulario,
  type ValoresFormularioEquipo,
} from "../lib/formularioEquipo";
import { listarAsignaciones, type Asignacion } from "../lib/operaciones";
import { crearEquipo, type Equipo } from "../lib/servicios";
import { clasificarErrorApi, interpretarEquipo } from "../lib/respuestaEquipo";
import styles from "./PanelEquipo.module.css";

type Props = {
  misionId: number;
  presupuesto?: number;
  objetivo?: number;
  rolesRequeridos?: string[];
};

// Panel lateral de la formación: resumen en vivo + formulario React Hook Form + Zod.
export function PanelEquipo({
  misionId,
  presupuesto = 100,
  objetivo = 0,
  rolesRequeridos = [],
}: Props) {
  const { ids } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();
  const [catalogo, setCatalogo] = useState<Heroe[]>([]);
  const [tokenManual, setTokenManual] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");
  const [creado, setCreado] = useState<Equipo | null>(null);
  const [asignando, setAsignando] = useState(false);
  const [errorAsignar, setErrorAsignar] = useState("");
  const [ultimaAsignacion, setUltimaAsignacion] = useState<AsignacionGraphQL | null>(null);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const token = sesion?.token ?? tokenManual.trim();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ValoresFormularioEquipo>({
    resolver: zodResolver(equipoFormSchema),
    defaultValues: {
      nombre: "",
      integrantes:
        ids.length >= 2
          ? ids.map((id) => ({ heroeId: id }))
          : [{ heroeId: 1 }, { heroeId: 2 }],
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "integrantes",
  });

  useEffect(() => {
    let activo = true;
    cacheCatalogoPublico
      .obtener()
      .then((lista) => {
        if (activo) setCatalogo(lista);
      })
      .catch(() => {
        // El error se muestra en el catálogo
      });
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (ids.length > 0) {
      replace(ids.map((id) => ({ heroeId: id })));
    }
  }, [ids, replace]);

  const heroesSeleccionados = ids
    .map((id) => catalogo.find((h) => h.id === id))
    .filter((h): h is Heroe => Boolean(h));
  const resumen = resumirEquipo(heroesSeleccionados);
  const excedePresupuesto = resumen.coste > presupuesto;
  const faltaPotencia = objetivo > 0 && resumen.potencia < objetivo;
  const rolesFaltantes = rolesRequeridos.filter(
    (req) => !resumen.roles.some((r) => r.toLocaleLowerCase() === req.toLocaleLowerCase())
  );

  async function onSubmit(valores: ValoresFormularioEquipo) {
    setErrorServidor("");
    setCreado(null);

    const formData = new FormData();
    formData.set("nombre", String(valores.nombre ?? ""));
    for (const item of valores.integrantes) {
      formData.append("integrantes", String(item.heroeId ?? ""));
    }

    const validado = leerFormulario(formData);
    if (!validado.success) {
      setErrorServidor(validado.error.issues.map((i) => i.message).join(" · "));
      return;
    }

    setGuardando(true);
    try {
      const respuesta: unknown = await crearEquipo(token, validado.data);
      const resultado = interpretarEquipo(respuesta);
      if (!resultado.ok) {
        setErrorServidor(`Error de formato: ${resultado.error}`);
        return;
      }
      setCreado(resultado.equipo);
    } catch (e: unknown) {
      const clasificado = clasificarErrorApi(e);
      if (clasificado.tipo === "http" && clasificado.status === 401) {
        limpiarSesion();
      }
      setErrorServidor(clasificado.mensaje);
    } finally {
      setGuardando(false);
    }
  }

  async function onAsignar() {
    if (!creado) return;
    setAsignando(true);
    setErrorAsignar("");
    try {
      const asig = await asignarEquipo(token, {
        equipoId: creado.id,
        misionId,
      });
      setUltimaAsignacion(asig);
      const lista = await listarAsignaciones(token);
      setAsignaciones(lista);
    } catch (e: unknown) {
      const clasificado = clasificarErrorApi(e);
      if (clasificado.tipo === "http" && clasificado.status === 401) {
        limpiarSesion();
      }
      setErrorAsignar(clasificado.mensaje);
    } finally {
      setAsignando(false);
    }
  }

  const errorListaIntegrantes =
    errors.integrantes?.message || errors.integrantes?.root?.message;

  return (
    <aside className={styles.panel} aria-label="Tu equipo">
      <div className={styles.cabecera}>
        <p className="kicker" style={{ margin: 0 }}>
          Planificador · Misión {misionId}
        </p>
        <span className={styles.estadoChip}>{fields.length}/4 integrantes</span>
      </div>

      <section aria-label="Resumen del escuadrón" className={styles.resumen}>
        <p>
          <strong>Presupuesto:</strong> {resumen.coste} / {presupuesto} créditos{" "}
          {excedePresupuesto && <span className={styles.alertaTexto}>(excedido)</span>}
        </p>
        <p>
          <strong>Potencia:</strong> {resumen.potencia}
          {objetivo > 0 ? ` / ${objetivo} pts` : " pts"}{" "}
          {faltaPotencia && <span className={styles.alertaTexto}>(por debajo del objetivo)</span>}
        </p>
        <p>
          <strong>Roles cubiertos:</strong>{" "}
          {resumen.roles.length > 0 ? resumen.roles.join(", ") : "Ninguno"}
          {rolesFaltantes.length > 0 && (
            <span className={styles.alertaTexto}> · Faltan: {rolesFaltantes.join(", ")}</span>
          )}
        </p>
      </section>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className={styles.formulario}>
        <div>
          <label htmlFor="nombre-equipo">Nombre del equipo</label>
          <input
            id="nombre-equipo"
            type="text"
            placeholder="Equipo norte"
            aria-invalid={Boolean(errors.nombre)}
            {...register("nombre")}
          />
          {errors.nombre && <p role="alert">{errors.nombre.message}</p>}
        </div>

        <fieldset>
          <legend>Integrantes (2 a 4 IDs únicos)</legend>
          {fields.map((field, index) => (
            <div key={field.id}>
              <label htmlFor={`integrante-${index}`}>Integrante #{index + 1}</label>
              <input
                id={`integrante-${index}`}
                type="number"
                min={1}
                step={1}
                aria-invalid={Boolean(errors.integrantes?.[index]?.heroeId)}
                {...register(`integrantes.${index}.heroeId`)}
              />
              {fields.length > 2 && (
                <button type="button" onClick={() => remove(index)}>
                  Quitar
                </button>
              )}
              {errors.integrantes?.[index]?.heroeId && (
                <p role="alert">{errors.integrantes[index]?.heroeId?.message}</p>
              )}
            </div>
          ))}
          {fields.length < 4 && (
            <button type="button" onClick={() => append({ heroeId: fields.length + 1 })}>
              Añadir integrante
            </button>
          )}
          {errorListaIntegrantes && <p role="alert">{errorListaIntegrantes}</p>}
        </fieldset>

        {!sesion && (
          <div>
            <label htmlFor="token-temporal">Token Bearer (temporal)</label>
            <input
              id="token-temporal"
              type="password"
              value={tokenManual}
              onChange={(e) => setTokenManual(e.target.value)}
              placeholder="Pega tu token o inicia sesión en /ingresar"
            />
          </div>
        )}

        <button type="submit" className="boton-primario" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar equipo"}
        </button>
      </form>

      {guardando && <p role="status">Enviando equipo…</p>}
      {errorServidor && (
        <div role="alert">
          <p>{errorServidor}</p>
        </div>
      )}
      {creado && (
        <div>
          <p role="status">
            Equipo guardado: #{creado.id} · {creado.nombre} · coste {creado.coste} · potencia{" "}
            {creado.potencia}
          </p>
          <button
            type="button"
            className="boton-primario"
            onClick={() => void onAsignar()}
            disabled={asignando}
          >
            {asignando ? "Asignando…" : "Asignar"}
          </button>
          {errorAsignar && (
            <div role="alert">
              <p>Error GraphQL al asignar: {errorAsignar}</p>
              <button type="button" onClick={() => void onAsignar()}>
                Reintentar
              </button>
            </div>
          )}
          {ultimaAsignacion && (
            <p role="status">
              Asignación #{ultimaAsignacion.id} confirmada (equipo #{ultimaAsignacion.equipoId} →
              misión #{ultimaAsignacion.misionId}). Total asignaciones: {asignaciones.length}.
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
