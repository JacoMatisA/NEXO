import Image from "next/image";
import Link from "next/link";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { API_NEXO } from "../lib/config";
import styles from "./Campana.module.css";

export const dynamic = "force-dynamic";

// Las misiones 1 a 6 son las predeterminadas del catálogo; las demás se crearon desde /coordinacion.
const ULTIMA_MISION_BASE = 6;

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

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

function leerDatosCampana(datos: unknown): {
  misiones: MisionCatalogo[];
  lugares: Map<number, string>;
  totalHeroes: number;
} {
  const lugares = new Map<number, string>();
  if (!esRegistro(datos)) {
    return { misiones: [], lugares, totalHeroes: 0 };
  }

  const totalHeroes = Array.isArray(datos.heroes) ? datos.heroes.length : 0;

  if (Array.isArray(datos.lugares)) {
    for (const item of datos.lugares) {
      if (esRegistro(item) && typeof item.id === "number" && typeof item.nombre === "string") {
        lugares.set(item.id, item.nombre);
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

  return { misiones, lugares, totalHeroes };
}

function TarjetaMision({
  mision,
  nombreLugar,
  esCoordinacion,
}: {
  mision: MisionCatalogo;
  nombreLugar?: string;
  esCoordinacion?: boolean;
}) {
  const codigo = String(mision.id).padStart(2, "0");
  return (
    <article className={styles.tarjetaMision}>
      <div className={styles.bannerMision}>
        {mision.riesgo ? (
          <span className={styles.chipRiesgo}>Riesgo {mision.riesgo.toLowerCase()}</span>
        ) : esCoordinacion ? (
          <span className={styles.chipRiesgo}>Coordinación</span>
        ) : null}
        {nombreLugar && <span className={styles.chipRiesgo}>{nombreLugar}</span>}
      </div>

      <div className={styles.cuerpoMision}>
        <div>
          <p className={styles.codigoMision}>Operación {codigo}</p>
          <h3 className={styles.tituloMision}>{mision.nombre}</h3>
        </div>

        {mision.descripcion && <p className={styles.descripcionMision}>{mision.descripcion}</p>}

        <div className={styles.metricasMision}>
          <div>
            <span className={styles.metricaValor}>2–4</span>
            <span className={styles.metricaEtiqueta}>héroes</span>
          </div>
          <div>
            <span className={styles.metricaValor}>{mision.presupuesto}</span>
            <span className={styles.metricaEtiqueta}>créditos máx.</span>
          </div>
          <div>
            <span className={styles.metricaValor}>{mision.objetivo}</span>
            <span className={styles.metricaEtiqueta}>potencia mín.</span>
          </div>
        </div>

        <div className={styles.filaRoles}>
          <span>Necesitas</span>
          {mision.rolesRequeridos.length > 0 ? (
            mision.rolesRequeridos.map((rol) => (
              <span key={rol} className={styles.chipRol}>
                {rol}
              </span>
            ))
          ) : (
            <span className={styles.chipRol}>Libre</span>
          )}
        </div>

        <Link href={`/formacion/${mision.id}`} className={styles.enlaceMision}>
          <span>Ver briefing y formar equipo</span>
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}

// Campaña: portada y tarjetas de misión cargadas en el servidor.
export default async function Campana() {
  const catalogo = await cargarCatalogoServidor(API_NEXO);
  const { misiones, lugares, totalHeroes } = leerDatosCampana(catalogo);
  const misionesBase = misiones.filter((m) => m.id <= ULTIMA_MISION_BASE);
  const misionesCoordinador = misiones.filter((m) => m.id > ULTIMA_MISION_BASE);
  const primeraMisionId = misionesBase[0]?.id ?? misiones[0]?.id ?? 1;

  return (
    <main className="pagina">
      <section className={styles.hero} aria-labelledby="titulo-portada">
        <Image
          src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/guardianes.png"
          alt="Guardianes de Ciudad Nexo, Sector 07"
          width={1440}
          height={640}
          priority
          sizes="(max-width: 900px) 100vw, 1440px"
          className={styles.heroImagen}
        />
        <div className={styles.heroVelo} aria-hidden="true" />

        <div className={styles.heroContenido}>
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada" className={styles.heroTitulo}>
            El mañana necesita <span className={styles.heroAcento}>un equipo.</span>
          </h1>
          <p className={styles.heroSubtitulo}>
            Elige a quienes harán la diferencia. Forma tu escuadrón. Protege la ciudad.
          </p>
          <Link href={`/formacion/${primeraMisionId}`} className="boton-primario">
            Elegir una misión ↗
          </Link>
        </div>

        <div className={styles.heroPie}>
          <span>01 / Protocolo Amanecer</span>
          <span>
            {totalHeroes || 18} agentes · {misiones.length} misiones
          </span>
        </div>
      </section>

      <div className={styles.bandaEditorial}>
        <span className={styles.bandaEtiqueta}>Un universo original</span>
        <p className={styles.bandaFrase}>Distintos poderes. Un mismo propósito.</p>
        <span className={styles.bandaEtiqueta}>Reto 04 / Frontend</span>
      </div>

      <section id="misiones" className={styles.seccionMisiones} aria-labelledby="titulo-misiones">
        <div className={styles.cabeceraSeccion}>
          <div>
            <p className="kicker">01 / El objetivo</p>
            <h2 id="titulo-misiones">La ciudad no espera.</h2>
          </div>
          <p className={styles.notaSeccion}>
            Conoce el objetivo y sus condiciones. Abre una misión antes de reunir a tu equipo.
          </p>
        </div>

        {misionesBase.length === 0 ? (
          <p>No hay misiones disponibles en este momento.</p>
        ) : (
          <div className={styles.gridMisiones}>
            {misionesBase.map((mision) => (
              <TarjetaMision
                key={mision.id}
                mision={mision}
                nombreLugar={mision.lugarId ? lugares.get(mision.lugarId) : undefined}
              />
            ))}
          </div>
        )}
      </section>

      {misionesCoordinador.length > 0 && (
        <section className={styles.seccionMisiones} aria-labelledby="titulo-misiones-coordinacion">
          <div className={styles.cabeceraSeccion}>
            <div>
              <p className="kicker">02 / Coordinación</p>
              <h2 id="titulo-misiones-coordinacion">Misiones publicadas por coordinación</h2>
            </div>
            <p className={styles.notaSeccion}>
              Operaciones adicionales creadas desde el panel de coordinación.
            </p>
          </div>
          <div className={styles.gridMisiones}>
            {misionesCoordinador.map((mision) => (
              <TarjetaMision
                key={mision.id}
                mision={mision}
                nombreLugar={mision.lugarId ? lugares.get(mision.lugarId) : undefined}
                esCoordinacion
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
