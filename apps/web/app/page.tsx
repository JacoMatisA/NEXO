import Image from "next/image";
import Link from "next/link";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { API_NEXO } from "../lib/config";

export const dynamic = "force-dynamic";

type MisionCatalogo = {
  id: number;
  nombre: string;
  lugarId?: number;
  riesgo?: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
  descripcion?: string;
};

type LugarCatalogo = {
  id: number;
  nombre: string;
};

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

function leerMisiones(datos: unknown): {
  misiones: MisionCatalogo[];
  lugares: Map<number, string>;
} {
  const lugares = new Map<number, string>();
  if (!esRegistro(datos)) {
    return { misiones: [], lugares };
  }

  if (Array.isArray(datos.lugares)) {
    for (const item of datos.lugares) {
      if (esRegistro(item) && typeof item.id === "number" && typeof item.nombre === "string") {
        const lugar: LugarCatalogo = { id: item.id, nombre: item.nombre };
        lugares.set(lugar.id, lugar.nombre);
      }
    }
  }

  const misiones: MisionCatalogo[] = [];
  if (Array.isArray(datos.misiones)) {
    for (const item of datos.misiones) {
      if (!esRegistro(item) || typeof item.id !== "number") continue;
      const roles = Array.isArray(item.rolesRequeridos)
        ? item.rolesRequeridos.filter((r): r is string => typeof r === "string")
        : [];
      const base = etiquetaMision({
        nombre: typeof item.nombre === "string" ? item.nombre : undefined,
        presupuesto: typeof item.presupuesto === "number" ? item.presupuesto : undefined,
      });
      misiones.push({
        id: item.id,
        nombre: base.nombre,
        presupuesto: base.presupuesto,
        objetivo: typeof item.objetivo === "number" ? item.objetivo : 0,
        rolesRequeridos: roles,
        lugarId: typeof item.lugarId === "number" ? item.lugarId : undefined,
        riesgo: typeof item.riesgo === "string" ? item.riesgo : undefined,
        descripcion: typeof item.descripcion === "string" ? item.descripcion : undefined,
      });
    }
  }

  return { misiones, lugares };
}

// Campaña: portada y tarjetas de misión cargadas en el servidor.
export default async function Campana() {
  const catalogo = await cargarCatalogoServidor(API_NEXO);
  const { misiones, lugares } = leerMisiones(catalogo);
  const primeraMisionId = misiones[0]?.id ?? 1;

  return (
    <main className="pagina">
      <section aria-labelledby="titulo-portada">
        <p className="kicker">Ciudad Nexo / Sector 07</p>
        <h1 id="titulo-portada">Forma tu escuadrón. Protege la ciudad.</h1>
        <p>
          Coordina héroes según su rol, respeta el presupuesto de créditos y alcanza el objetivo de
          potencia en cada sector de Ciudad Nexo.
        </p>
        <div style={{ margin: "1.25rem 0" }}>
          <Image
            src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/guardianes.png"
            alt="Guardianes de Ciudad Nexo, Sector 07"
            width={1200}
            height={420}
            priority
            sizes="(max-width: 900px) 100vw, 1200px"
            style={{ width: "100%", height: "auto", borderRadius: "8px", display: "block" }}
          />
        </div>
        <Link href={`/formacion/${primeraMisionId}`} className="boton-primario">
          Iniciar primera misión
        </Link>
      </section>

      <section aria-labelledby="titulo-misiones" style={{ marginTop: "2.5rem" }}>
        <h2 id="titulo-misiones">Misiones activas ({misiones.length})</h2>
        {misiones.length === 0 ? (
          <p>No hay misiones disponibles en este momento.</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.25rem",
              marginTop: "1rem",
            }}
          >
            {misiones.map((mision) => {
              const nombreLugar = mision.lugarId ? lugares.get(mision.lugarId) : undefined;
              return (
                <article
                  key={mision.id}
                  style={{
                    border: "1px solid var(--color-borde-fuerte, #6d897a)",
                    borderRadius: "var(--radio-md, 8px)",
                    padding: "1.25rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                    color: "#f4f7f5",
                    backgroundImage:
                      "linear-gradient(180deg, rgba(11, 20, 17, 0.72), rgba(11, 20, 17, 0.92)), url('https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/ciudad-misiones.png')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  <p style={{ margin: 0, fontSize: "0.85rem", opacity: 0.85 }}>
                    Misión #{mision.id}
                    {nombreLugar ? ` · ${nombreLugar}` : ""}
                    {mision.riesgo ? ` · Riesgo ${mision.riesgo}` : ""}
                  </p>
                  <h3 style={{ margin: 0 }}>{mision.nombre}</h3>
                  {mision.descripcion && <p style={{ margin: 0 }}>{mision.descripcion}</p>}
                  <p style={{ margin: "0.25rem 0 0" }}>
                    <strong>Presupuesto:</strong> {mision.presupuesto} créditos ·{" "}
                    <strong>Objetivo:</strong> {mision.objetivo} pts
                  </p>
                  <p style={{ margin: 0 }}>
                    <strong>Roles requeridos:</strong>{" "}
                    {mision.rolesRequeridos.length > 0
                      ? mision.rolesRequeridos.join(", ")
                      : "Libre"}
                  </p>
                  <div style={{ marginTop: "0.5rem" }}>
                    <Link href={`/formacion/${mision.id}`} className="boton-primario">
                      Formar escuadrón →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
