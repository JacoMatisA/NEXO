export default function Loading() {
  return (
    <main className="pagina" role="status" aria-live="polite" aria-busy="true">
      <p>Cargando datos de Ciudad Nexo…</p>
      <div
        aria-hidden="true"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1rem",
          marginTop: "1rem",
        }}
      >
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            style={{
              height: "140px",
              borderRadius: "8px",
              background: "rgba(109, 137, 122, 0.18)",
            }}
          />
        ))}
      </div>
    </main>
  );
}
