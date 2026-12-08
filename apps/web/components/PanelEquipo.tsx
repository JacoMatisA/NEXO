"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { asignarEquipo, type AsignacionGraphQL } from "../lib/consultas";
import {
  equipoFormSchema,
  leerFormulario,
  type ValoresFormularioEquipo,
} from "../lib/formularioEquipo";
import { listarAsignaciones, type Asignacion } from "../lib/operaciones";
import { crearEquipo, type Equipo } from "../lib/servicios";
import { clasificarErrorApi, interpretarEquipo } from "../lib/respuestaEquipo";

type Props = {
  misionId: number;
};

// Panel lateral de la formación: formulario con React Hook Form + Zod y campos dinámicos.
export function PanelEquipo({ misionId }: Props) {
  const { ids } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();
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

  const { fields, append, remove } = useFieldArray({
    control,
    name: "integrantes",
  });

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
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {fields.length} de 4 integrantes
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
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
