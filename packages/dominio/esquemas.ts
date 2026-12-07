import { z } from "zod";
import { esObjeto } from "./estado";
import type { Heroe } from "./tipos";

export const esquemaHeroe = z.object({
  id: z.number(),
  nombre: z.string(),
  rol: z.string(),
  coste: z.number(),
  fuerza: z.number(),
  inteligencia: z.number(),
  velocidad: z.number(),
  arte: z
    .object({
      retrato: z.string(),
      columna: z.number(),
      fila: z.number(),
      columnas: z.number(),
      filas: z.number(),
    })
    .optional(),
});

export const esquemaCatalogo = z.object({
  heroes: z.array(esquemaHeroe),
});

export function validarCatalogo(datos: unknown): Heroe[] {
  if (!esObjeto(datos)) {
    throw new Error("La respuesta del catálogo no es un objeto válido");
  }
  const resultado = esquemaCatalogo.safeParse(datos);
  if (!resultado.success) {
    const detalle = resultado.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join(" | ");
    throw new Error(`Catálogo inválido: ${detalle}`);
  }
  return resultado.data.heroes;
}
