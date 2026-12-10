import type { Heroe } from "./tipos";

export function resumirEquipo(equipo: Heroe[]) {
  const coste = equipo.reduce((acum, heroe) => acum + heroe.coste, 0);
  const potencia = Math.round(
    equipo.reduce(
      (acum, heroe) =>
        acum + (heroe.fuerza + heroe.inteligencia + heroe.velocidad) / 3,
      0
    )
  );
  const roles = [...new Set(equipo.map((heroe) => heroe.rol))]; //elimina duplicados

  return { coste, potencia, roles };
}
