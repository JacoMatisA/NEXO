import Link from "next/link";

export function rutaHeroe(id: number): string {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("ID inválido");
  }
  return `/heroes/${id}`;
}

export function EnlaceHeroe({ heroe }: { heroe: { id: number; nombre: string } }) {
  return <Link href={rutaHeroe(heroe.id)}>{heroe.nombre}</Link>;
}
