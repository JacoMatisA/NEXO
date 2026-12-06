import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { reclutar } from "../../../packages/dominio/reclutar";
import type { Heroe } from "../../../packages/dominio/tipos";

export type AccionEquipo =
  | { tipo: "reclutar"; heroe: Heroe }
  | { tipo: "quitar"; id: number }
  | { tipo: "limpiar" };

export function equipoReducer(estado: Heroe[], accion: AccionEquipo): Heroe[] {
  switch (accion.tipo) {
    case "reclutar":
      return reclutar(estado, accion.heroe);
    case "quitar":
      return estado.filter(h => h.id !== accion.id);
    case "limpiar":
      return [];
  }
}

type ValorEquipoContext = {
  equipo: Heroe[];
  dispatch: Dispatch<AccionEquipo>;
};

const EquipoContext = createContext<ValorEquipoContext | null>(null);

export function EquipoProvider({ children }: { children: ReactNode }) {
  const [equipo, dispatch] = useReducer(equipoReducer, []);
  return <EquipoContext.Provider value={{ equipo, dispatch }}>{children}</EquipoContext.Provider>;
}

export function useEquipo() {
  const contexto = useContext(EquipoContext);
  if (!contexto) throw new Error("useEquipo debe usarse dentro de EquipoProvider");
  return contexto;
}
