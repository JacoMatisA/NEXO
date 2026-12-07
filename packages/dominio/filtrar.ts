import type { Heroe } from "./tipos";

export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  const busqueda = texto.toLocaleLowerCase().trim();
  return heroes.filter((heroe) =>
    heroe.nombre.toLocaleLowerCase().includes(busqueda)
  );
};
