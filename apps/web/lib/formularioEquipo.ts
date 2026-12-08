import { z } from "zod";

export const equipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener entre 3 y 60 caracteres")
    .max(60, "El nombre debe tener entre 3 y 60 caracteres"),
  integrantes: z
    .array(z.number().int("Cada ID debe ser un entero").positive("Cada ID debe ser positivo"))
    .min(2, "Selecciona al menos 2 integrantes")
    .max(4, "Máximo 4 integrantes")
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "No se permiten integrantes repetidos",
    }),
});

export type DatosEquipo = z.infer<typeof equipoSchema>;

export function leerFormulario(form: FormData) {
  const rawNombre = form.get("nombre");
  const nombre = typeof rawNombre === "string" ? rawNombre : "";
  const integrantes = form
    .getAll("integrantes")
    .map((v) => (typeof v === "string" && v.trim() !== "" ? Number(v) : Number.NaN));

  return equipoSchema.safeParse({ nombre, integrantes });
}

export const equipoFormSchema = z.object({
  nombre: equipoSchema.shape.nombre,
  integrantes: z
    .array(
      z.object({
        heroeId: z.coerce
          .number({ message: "Ingresa un ID numérico" })
          .int("Debe ser un número entero")
          .positive("Debe ser un entero positivo"),
      })
    )
    .min(2, "Agrega al menos 2 integrantes")
    .max(4, "Máximo 4 integrantes")
    .refine((items) => new Set(items.map((i) => i.heroeId)).size === items.length, {
      message: "No se permiten integrantes repetidos",
    }),
});

export type ValoresFormularioEquipo = z.input<typeof equipoFormSchema>;
