"use client";

export default function ErrorCatalogo({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="pagina" role="alert">
      <h1>No pudimos cargar el catálogo</h1>
      <p>{error.message || "Error inesperado al consultar la API."}</p>
      <button type="button" onClick={reset}>
        Reintentar
      </button>
    </main>
  );
}
