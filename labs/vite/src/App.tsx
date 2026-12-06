import { useEffect, useState } from "react";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { validarCatalogo } from "../../../packages/dominio/esquemas";
import type { Heroe } from "../../../packages/dominio/tipos";
import { catalogoInvalido } from "./fixtureInvalido";
import { TarjetaHeroe } from "./TarjetaHeroe";

export function App() {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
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
  function probarFixtureInvalido() {
    try {
      setCarga({ estado: "listo", datos: validarCatalogo(catalogoInvalido) });
    } catch (e: unknown) {
      setCarga({ estado: "error", mensaje: e instanceof Error ? e.message : String(e) });
    }
  }
  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO · Central</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
    {carga.estado === "cargando" ? <p role="status">Buscando héroes…</p> : carga.estado === "error" ? <div role="alert"><p>{carga.mensaje}</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div> : <>
      <h2>{carga.datos.length} héroes disponibles</h2>
      <button onClick={probarFixtureInvalido}>Probar fixture inválido</button>
      {seleccionado && <p>Héroe seleccionado: {seleccionado.nombre}</p>}
      <div className="catalogo">{carga.datos.map(heroe => <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={setSeleccionado} />)}</div>
    </>}
  </main>;
}
