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
      <h1>Conexión interrumpida</h1>
      <p>
        {error.message ||
          "No se pudieron cargar los datos desde la API de NEXO. Puedes reintentar sin recargar la página."}
      </p>
      <button type="button" className="boton-primario" onClick={reset}>
        Reintentar
      </button>
    </main>
  );
}
