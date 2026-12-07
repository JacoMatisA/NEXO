const DETALLES: Record<string, { descripcion: string; objetivo: string }> = {
  "Apagón en el puerto": {
    descripcion:
      "Restablecer la red eléctrica del muelle antes de la marea alta.",
    objetivo: "Asegurar los generadores y evacuar a los operarios.",
  },
};

export function obtenerDetalleMision(nombre: string): string {
  const info = DETALLES[nombre];
  return info?.descripcion ?? "Detalle no disponible para esta misión.";
}
