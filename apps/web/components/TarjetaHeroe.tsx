import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
  lleno?: boolean;
  onAlternar?: (heroe: Heroe) => void;
};

function estiloAtlas(arte: NonNullable<Heroe["arte"]>, usarCuerpoCompleto = false) {
  const imagen = usarCuerpoCompleto && arte.cuerpoCompleto ? arte.cuerpoCompleto : arte.retrato;
  const x = arte.columnas > 1 ? (arte.columna / (arte.columnas - 1)) * 100 : 0;
  const y = arte.filas > 1 ? (arte.fila / (arte.filas - 1)) * 100 : 0;
  return {
    backgroundImage: `url('${imagen}')`,
    backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
    backgroundPosition: `${x}% ${y}%`,
  };
}

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
export function TarjetaHeroe({ heroe, seleccionada = false, lleno = false, onAlternar }: Props) {
  return (
    <article className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}>
      {heroe.arte && (
        <div
          role="img"
          aria-label={`Retrato de ${heroe.nombre}`}
          className={styles.retrato}
          style={estiloAtlas(heroe.arte)}
        />
      )}
      <div className={styles.cuerpo}>
        <p className={styles.rol}>
          {heroe.rol} · {heroe.coste} créditos
        </p>
        <h3 className={styles.nombre}>
          <EnlaceHeroe heroe={heroe} />
        </h3>
        <p className={styles.datos}>
          Fuerza {heroe.fuerza} · Inteligencia {heroe.inteligencia} · Velocidad {heroe.velocidad}
        </p>
        {onAlternar && (
          <button
            type="button"
            className={seleccionada ? styles.botonSecundario : "boton-primario"}
            onClick={() => onAlternar(heroe)}
            disabled={!seleccionada && lleno}
            aria-pressed={seleccionada}
          >
            {seleccionada ? "Retirar" : lleno ? "Equipo lleno" : "Reclutar"}
          </button>
        )}
      </div>
    </article>
  );
}
