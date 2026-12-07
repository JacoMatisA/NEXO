import type { Heroe } from "./tipos";

export function reclutar(equipo: Heroe[], heroe: Heroe): Heroe[] {
  if (equipo.length >= 4 || equipo.map((item) => item.id).includes(heroe.id)) {
    return equipo;
  }
  return [...equipo, heroe];
}

export function sumarCreditos(...costes: number[]): number {
  return costes.reduce((acum, item) => acum + item, 0);
}
