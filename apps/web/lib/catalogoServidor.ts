export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  const base = api.replace(/\/+$/, "");
  const response = await fetch(`${base}/catalogo`, { cache: "no-store" });
  if (!response.ok) {
    const error = new Error(`Error HTTP ${response.status}`) as Error & {
      status: number;
    };
    error.status = response.status;
    throw error;
  }
  return response.json();
}