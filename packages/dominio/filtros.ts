export function serializarFiltros(nombre: string, rol: string): string {
  const filtros = { nombre: nombre, rol: rol };
  const params = new URLSearchParams(filtros);
  const queryString = params.toString();

  return queryString;
}
