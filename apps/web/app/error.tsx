"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="pagina" role="alert">
      <h1>Algo salió mal</h1>
      <p>{error.message || "Error inesperado al cargar esta vista."}</p>
      <button type="button" onClick={reset}>
        Reintentar
      </button>
    </main>
  );
}
