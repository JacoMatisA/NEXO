import { useState } from "react";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { sumarCreditos } from "../../../packages/dominio/reclutar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { EquipoProvider, useEquipo } from "./EquipoContext";
import { EstadoCatalogo } from "./EstadoCatalogo";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

function VistaFormacion({ heroes }: { heroes: Heroe[] }) {
  const { ids, dispatch } = useEquipo();
  const integrantes = heroes.filter((h) => ids.includes(h.id));
  const resumen = resumirEquipo(integrantes);
  const totalCreditos = sumarCreditos(...integrantes.map((h) => h.coste));

  return (
    <section>
      <h2>Formación ({integrantes.length} / 4)</h2>
      <p>
        {totalCreditos} créditos · {resumen.potencia} de potencia
      </p>
      {integrantes.length === 0 ? (
        <p>Aún no has reclutado héroes.</p>
      ) : (
        <>
          <ul>
            {integrantes.map((heroe) => (
              <li key={heroe.id}>
                {heroe.nombre} ({heroe.rol} · {heroe.coste} créditos){" "}
                <button
                  onClick={() => dispatch({ tipo: "retirar", id: heroe.id })}
                >
                  Retirar
                </button>
              </li>
            ))}
          </ul>
          <button onClick={() => dispatch({ tipo: "vaciar" })}>
            Vaciar equipo
          </button>
        </>
      )}
    </section>
  );
}

function VistaCatalogo() {
  const { carga, heroes, error, reintentar } = useCatalogo(
    API_URL + "/catalogo"
  );
  const { dispatch } = useEquipo();
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [busqueda, setBusqueda] = useState(
    () => new URLSearchParams(window.location.search).get("nombre") ?? ""
  );
  const [rol, setRol] = useState(
    () => new URLSearchParams(window.location.search).get("rol") ?? ""
  );
  const [vistaCompacta, setVistaCompacta] = useState(false);

  const onReclutar = (heroe: Heroe) => {
    setSeleccionado(heroe);
    dispatch({ tipo: "añadir", id: heroe.id });
  };

  const onSeleccionar = (id: number) => {
    const encontrado = heroes.find((h) => h.id === id);
    if (encontrado) onReclutar(encontrado);
  };

  const rolesDisponibles = [...new Set(heroes.map((h) => h.rol))];
  const visibles = filtrarHeroes(heroes, busqueda).filter(
    (h) => !rol || h.rol.toLocaleLowerCase() === rol.toLocaleLowerCase()
  );
  const consulta = serializarFiltros(busqueda, rol);
  const enlace = `${window.location.pathname}?${consulta}`;

  if (carga.estado !== "listo") {
    return (
      <EstadoCatalogo
        estado={carga.estado}
        heroes={[]}
        error={error}
        onReintentar={reintentar}
        onSeleccionar={onSeleccionar}
      />
    );
  }

  return (
    <>
      <VistaFormacion heroes={heroes} />
      <h2>{visibles.length} héroes disponibles</h2>
      <button type="button" onClick={reintentar}>
        Recargar catálogo
      </button>
      <button type="button" onClick={() => setVistaCompacta((v) => !v)}>
        {vistaCompacta ? "Ver tarjetas" : "Vista compacta"}
      </button>
      <input
        type="search"
        placeholder="Buscar héroe..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      <select value={rol} onChange={(e) => setRol(e.target.value)}>
        <option value="">Todos los roles</option>
        {rolesDisponibles.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <a href={enlace}>Compartir filtros</a>
      {seleccionado && <p>Héroe seleccionado: {seleccionado.nombre}</p>}
      {vistaCompacta || visibles.length === 0 ? (
        <EstadoCatalogo
          estado="listo"
          heroes={visibles}
          onReintentar={reintentar}
          onSeleccionar={onSeleccionar}
        />
      ) : (
        <div className="catalogo">
          {visibles.map((heroe) => (
            <TarjetaHeroe
              key={heroe.id}
              heroe={heroe}
              onReclutar={onReclutar}
            />
          ))}
        </div>
      )}
    </>
  );
}

function Central() {
  const { ids } = useEquipo();
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);
  const [detalleMision, setDetalleMision] = useState<string | null>(null);

  const etiqueta = etiquetaMision({
    nombre: "Apagón en el puerto",
    presupuesto: 0,
  });

  async function abrirDetalleMision() {
    const { obtenerDetalleMision } = await import("./detalleMision");
    setDetalleMision(obtenerDetalleMision(etiqueta.nombre));
  }

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO · Central</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
        <p>
          Misión: {etiqueta.nombre} · Presupuesto: {etiqueta.presupuesto}{" "}
          créditos
        </p>
        <button onClick={abrirDetalleMision}>Ver detalle de misión</button>
        {detalleMision && <p>{detalleMision}</p>}
        <p>Equipo: {ids.length} / 4</p>
        <button onClick={() => setMostrarCatalogo((v) => !v)}>
          {mostrarCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
        </button>
      </header>
      {mostrarCatalogo && <VistaCatalogo />}
    </main>
  );
}

export function App() {
  return (
    <EquipoProvider>
      <Central />
    </EquipoProvider>
  );
}
