import { computed, signal } from "@preact/signals-core";
import { useSignals } from "@preact/signals-react/runtime";
import { useRef } from "react";
import { crearPresupuesto } from "./presupuesto";

type HeroeDemo = {
  id: number;
  nombre: string;
  rol: string;
  coste: number;
  potencia: number;
};

const HEROES_DEMO: HeroeDemo[] = [
  { id: 1, nombre: "Voltaria", rol: "Vanguardia", coste: 25, potencia: 68 },
  { id: 2, nombre: "Bruma", rol: "Soporte", coste: 20, potencia: 54 },
  { id: 3, nombre: "Raíz", rol: "Control", coste: 30, potencia: 62 },
  { id: 4, nombre: "Órbita", rol: "Control", coste: 35, potencia: 75 },
];

const LIMITE_MISION = 100;
const presupuesto = crearPresupuesto(LIMITE_MISION);
const reclutados = signal<HeroeDemo[]>([]);
const potenciaTotal = computed(() =>
  reclutados.value.reduce((acum, heroe) => acum + heroe.potencia, 0)
);

function reclutarHeroe(heroe: HeroeDemo) {
  if (
    reclutados.value.length >= 4 ||
    reclutados.value.some((h) => h.id === heroe.id) ||
    heroe.coste > presupuesto.disponible.value
  ) {
    return;
  }
  reclutados.value = [...reclutados.value, heroe];
  presupuesto.añadir(heroe.coste);
}

function retirarHeroe(indice: number) {
  reclutados.value = reclutados.value.filter((_, i) => i !== indice);
  presupuesto.retirar(indice);
}

function ResumenSignals() {
  useSignals();
  const renders = useRef(0);
  renders.current += 1;

  return (
    <section aria-label="Resumen reactivo con signals">
      <h2>Resumen derivado (Signals)</h2>
      <p>
        Presupuesto límite: <strong>{LIMITE_MISION}</strong> · Disponible:{" "}
        <strong>{presupuesto.disponible.value}</strong> créditos
      </p>
      <p>
        Potencia acumulada: <strong>{potenciaTotal.value}</strong>
      </p>
      <p>Actualizaciones de este panel: {renders.current}</p>
    </section>
  );
}

function PanelSinSuscripcion() {
  const renders = useRef(0);
  renders.current += 1;
  return (
    <section aria-label="Componente hermano aislado">
      <p>
        Componente hermano (no lee signals) — renders: <strong>{renders.current}</strong>
      </p>
    </section>
  );
}

export default function App() {
  useSignals();

  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "2rem", fontFamily: "system-ui" }}>
      <p>PASO 23 · LABORATORIO AISLADO</p>
      <h1>NEXO · Reactividad con Signals</h1>
      <p>
        El saldo disponible y la potencia se derivan con <code>computed</code> sin sincronizar
        estados mediante <code>useEffect</code>.
      </p>

      <ResumenSignals />
      <PanelSinSuscripcion />

      <section aria-labelledby="titulo-reclutar">
        <h2 id="titulo-reclutar">Héroes disponibles</h2>
        <ul>
          {HEROES_DEMO.map((heroe) => (
            <li key={heroe.id} style={{ marginBottom: "0.5rem" }}>
              {heroe.nombre} ({heroe.rol}) · coste {heroe.coste} · potencia {heroe.potencia}{" "}
              <button
                type="button"
                onClick={() => reclutarHeroe(heroe)}
                disabled={
                  reclutados.value.length >= 4 ||
                  reclutados.value.some((h) => h.id === heroe.id) ||
                  heroe.coste > presupuesto.disponible.value
                }
              >
                Reclutar
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-equipo-signals">
        <h2 id="titulo-equipo-signals">Equipo actual ({reclutados.value.length} / 4)</h2>
        {reclutados.value.length === 0 ? (
          <p>Aún no has reclutado héroes.</p>
        ) : (
          <ul>
            {reclutados.value.map((heroe, indice) => (
              <li key={`${heroe.id}-${indice}`} style={{ marginBottom: "0.5rem" }}>
                #{indice + 1} {heroe.nombre} (coste {heroe.coste}, potencia {heroe.potencia}){" "}
                <button type="button" onClick={() => retirarHeroe(indice)}>
                  Retirar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
