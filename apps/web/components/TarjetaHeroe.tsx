import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
};

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
export function TarjetaHeroe({ heroe }: Props) {
  return (
    <article>
      <h3>
        <EnlaceHeroe heroe={heroe} />
      </h3>
      <p>
        {heroe.rol} · {heroe.coste} créditos
      </p>
      <p>
        Fuerza {heroe.fuerza} · Inteligencia {heroe.inteligencia} · Velocidad {heroe.velocidad}
      </p>
    </article>
  );
}
