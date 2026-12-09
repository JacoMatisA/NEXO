import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";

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
    backgroundRepeat: "no-repeat",
  };
}

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
export function TarjetaHeroe({ heroe, seleccionada = false, lleno = false, onAlternar }: Props) {
  return (
    <article
      style={{
        border: seleccionada
          ? "2px solid var(--color-acento, #5b7d1f)"
          : "1px solid var(--color-borde-fuerte, #6d897a)",
        borderRadius: "var(--radio-md, 8px)",
        padding: "1rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
      }}
    >
      {heroe.arte && (
        <div
          role="img"
          aria-label={`Retrato de ${heroe.nombre}`}
          style={{
            width: "84px",
            height: "84px",
            borderRadius: "8px",
            ...estiloAtlas(heroe.arte),
          }}
        />
      )}
      <h3 style={{ margin: 0 }}>
        <EnlaceHeroe heroe={heroe} />
      </h3>
      <p style={{ margin: 0 }}>
        {heroe.rol} · {heroe.coste} créditos
      </p>
      <p style={{ margin: 0, fontSize: "0.9rem" }}>
        Fuerza {heroe.fuerza} · Inteligencia {heroe.inteligencia} · Velocidad {heroe.velocidad}
      </p>
      {onAlternar && (
        <button
          type="button"
          className={seleccionada ? undefined : "boton-primario"}
          onClick={() => onAlternar(heroe)}
          disabled={!seleccionada && lleno}
          aria-pressed={seleccionada}
        >
          {seleccionada ? "Retirar" : lleno ? "Equipo lleno" : "Reclutar"}
        </button>
      )}
    </article>
  );
}
