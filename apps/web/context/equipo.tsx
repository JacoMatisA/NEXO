"use client";

import { createContext, useContext, useReducer, type ReactNode } from "react";
import { equipoReducer, type Accion } from "../../../packages/dominio/equipoReducer";

type ValorEquipo = {
  ids: number[];
  despachar: (accion: Accion) => void;
};

const EquipoContext = createContext<ValorEquipo | null>(null);

// Estado global del equipo en formación (solo IDs; los datos de cada héroe vienen del catálogo).
export function EquipoProveedor({ children }: { children: ReactNode }) {
  const [ids, despachar] = useReducer(equipoReducer, []);
  return <EquipoContext.Provider value={{ ids, despachar }}>{children}</EquipoContext.Provider>;
}

export function useEquipo() {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoProveedor>.");
  return valor;
}
