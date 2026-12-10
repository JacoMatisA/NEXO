import { describe, expect, it } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";
//npx vitest run equipo.test.ts
describe("equipoReducer", () => {
  it("añade IDs sin mutar el estado original", () => {
    const inicial = Object.freeze([1]) as number[]; //[1] define el estado original del array
    const siguiente = equipoReducer(inicial, { tipo: "añadir", id: 2 });
    expect(siguiente).toEqual([1, 2]);
    expect(inicial).toEqual([1]);
    expect(siguiente).not.toBe(inicial);
  });

  it("rechaza duplicados y un quinto integrante", () => {
    const conDos = Object.freeze([1, 2]) as number[];
    expect(equipoReducer(conDos, { tipo: "añadir", id: 2 })).toEqual([1, 2]);

    const lleno = Object.freeze([1, 2, 3, 4]) as number[];
    expect(equipoReducer(lleno, { tipo: "añadir", id: 5 })).toEqual([
      1, 2, 3, 4,
    ]);
  });

  it("retira un ID sin mutar el estado original", () => {
    const inicial = Object.freeze([1, 2, 3]) as number[];
    const siguiente = equipoReducer(inicial, { tipo: "retirar", id: 2 });
    expect(siguiente).toEqual([1, 3]);
    expect(inicial).toEqual([1, 2, 3]);
  });

  it("vacía el equipo sin mutar el estado original", () => {
    const inicial = Object.freeze([1, 2, 3]) as number[];
    const siguiente = equipoReducer(inicial, { tipo: "vaciar" });
    expect(siguiente).toEqual([]);
    expect(inicial).toEqual([1, 2, 3]);
  });

  it("supera el contrato de probarReducer y distingue reducers defectuosos", () => {
    expect(
      probarReducer((estado, accion) => equipoReducer(estado, accion as never))
    ).toBe(true);

    const reducerConDuplicados = (
      estado: number[],
      accion: { tipo: string; id?: number }
    ) =>
      accion.tipo === "añadir" && accion.id !== undefined
        ? [...estado, accion.id]
        : estado;
    expect(probarReducer(reducerConDuplicados)).toBe(false);
  });
});
