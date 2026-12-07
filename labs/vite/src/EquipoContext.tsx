import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import {
  equipoReducer,
  type Accion,
} from "../../../packages/dominio/equipoReducer";

type ValorEquipoContext = {
  ids: number[];
  dispatch: Dispatch<Accion>;
};

const EquipoContext = createContext<ValorEquipoContext | null>(null);

export function EquipoProvider({ children }: { children: ReactNode }) {
  const [ids, dispatch] = useReducer(equipoReducer, []);
  return (
    <EquipoContext.Provider value={{ ids, dispatch }}>
      {children}
    </EquipoContext.Provider>
  );
}

export function useEquipo() {
  const contexto = useContext(EquipoContext);
  if (!contexto)
    throw new Error("useEquipo debe usarse dentro de EquipoProvider");
  return contexto;
}
