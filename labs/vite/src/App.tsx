import { useState } from "react";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { sumarCreditos } from "../../../packages/dominio/reclutar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { EquipoProvider, useEquipo } from "./EquipoContext";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";

const API_URL = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

function VistaCatalogo() {
  const { heroes, cargando, error, reintentar } = useCatalogo(API_URL + "/catalogo");
  const { dispatch } = useEquipo();
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [busqueda, setBusqueda] = useState("");

  const onReclutar = (heroe: Heroe) => {
    setSeleccionado(heroe);
    dispatch({ tipo: "reclutar", heroe });
  };

  const visibles = filtrarHeroes(heroes, busqueda);
  const resumen = resumirEquipo(heroes.slice(0, 3));

  if (cargando) return <p role="status">Buscando héroes…</p>;
  if (error) {
    return (
      <div role="alert">
        <p>{error}</p>
        <button onClick={reintentar}>Reintentar</button>
      </div>
    );
  }

  return <>
    <h2>{visibles.length} héroes disponibles</h2>
    <p>{resumen.coste} créditos · {resumen.potencia} de potencia</p>
    <button onClick={reintentar}>Recargar catálogo</button>
    <input type="search" placeholder="Buscar héroe..." value={busqueda} onChange={e => setBusqueda(e.target.value)} />
    {seleccionado && <p>Héroe seleccionado: {seleccionado.nombre}</p>}
    <div className="catalogo">{visibles.map(heroe => <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={onReclutar} />)}</div>
  </>;
}

function Central() {
  const { equipo, dispatch } = useEquipo();
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);
  const [detalleMision, setDetalleMision] = useState<string | null>(null);

  const totalCreditos = sumarCreditos(...equipo.map(h => h.coste));
  const etiqueta = etiquetaMision({ nombre: "Apagón en el puerto", presupuesto: 0 });

  async function abrirDetalleMision() {
    const { obtenerDetalleMision } = await import("./detalleMision");
    setDetalleMision(obtenerDetalleMision(etiqueta.nombre));
  }

  return <main>
    <header>
      <p>RETO 04 / MI LABORATORIO</p>
      <h1>NEXO · Central</h1>
      <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      <p>Misión: {etiqueta.nombre} · Presupuesto: {etiqueta.presupuesto} créditos</p>
      <button onClick={abrirDetalleMision}>Ver detalle de misión</button>
      {detalleMision && <p>{detalleMision}</p>}
      <p>Equipo: {equipo.length} / 4 · {totalCreditos} créditos</p>
      {equipo.length > 0 && <button onClick={() => dispatch({ tipo: "limpiar" })}>Limpiar equipo</button>}
      <button onClick={() => setMostrarCatalogo(v => !v)}>
        {mostrarCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
      </button>
    </header>
    {mostrarCatalogo && <VistaCatalogo />}
  </main>;
}

export function App() {
  return (
    <EquipoProvider>
      <Central />
    </EquipoProvider>
  );
}
