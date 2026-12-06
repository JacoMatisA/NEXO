import { useEffect, useState } from "react";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { validarCatalogo } from "../../../packages/dominio/esquemas";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { reclutar, sumarCreditos } from "../../../packages/dominio/reclutar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";

export function App() {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [detalleMision, setDetalleMision] = useState<string | null>(null);
  const onReclutar = (heroe: Heroe) => {
    setSeleccionado(heroe);
    setEquipo(actual => reclutar(actual, heroe));
  };
  useEffect(() => {
    const controller = new AbortController();
    setCarga({ estado: "cargando" });
    fetch((import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo", { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error("No pudimos cargar los héroes"); return r.json(); })
      .then((datos: unknown) => {
        setCarga({ estado: "listo", datos: validarCatalogo(datos) });
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) {
          setCarga({ estado: "error", mensaje: e instanceof Error ? e.message : String(e) });
        }
      });
    return () => controller.abort();
  }, [intento]);
  const heroes = carga.estado === "listo" ? carga.datos : [];
  const visibles = filtrarHeroes(heroes, busqueda);
  const resumen = resumirEquipo(heroes.slice(0, 3));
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
    </header>
    {carga.estado === "cargando" ? <p role="status">Buscando héroes…</p> : carga.estado === "error" ? <div role="alert"><p>{carga.mensaje}</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div> : <>
      <h2>{visibles.length} héroes disponibles</h2>
      <p>{resumen.coste} créditos · {resumen.potencia} de potencia</p>
      <input type="search" placeholder="Buscar héroe..." value={busqueda} onChange={e => setBusqueda(e.target.value)} />
      {seleccionado && <p>Héroe seleccionado: {seleccionado.nombre}</p>}
      <div className="catalogo">{visibles.map(heroe => <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={onReclutar} />)}</div>
    </>}
  </main>;
}
