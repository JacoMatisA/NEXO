import { describe, expect, it } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";
import { filtrarHeroes } from "../packages/dominio/filtrar";
import { serializarFiltros } from "../packages/dominio/filtros";

describe("dominio base", () => {
  it("filtra héroes sin distinguir mayúsculas", () => {
    const heroes = [
      {
        id: 1,
        nombre: "Bruma",
        rol: "Soporte",
        coste: 20,
        fuerza: 50,
        inteligencia: 80,
        velocidad: 70,
      },
      {
        id: 2,
        nombre: "Raíz",
        rol: "Tanque",
        coste: 30,
        fuerza: 90,
        inteligencia: 60,
        velocidad: 40,
      },
    ];
    expect(filtrarHeroes(heroes, "bruma").map((h) => h.nombre)).toEqual([
      "Bruma",
    ]);
  });

  it("evita duplicados y limita el equipo a cuatro IDs", () => {
    const estado = [1, 2, 3, 4];
    expect(equipoReducer(estado, { tipo: "añadir", id: 2 })).toBe(estado);
    expect(equipoReducer(estado, { tipo: "añadir", id: 5 })).toBe(estado);
    expect(equipoReducer(estado, { tipo: "retirar", id: 2 })).toEqual([
      1, 3, 4,
    ]);
    expect(equipoReducer(estado, { tipo: "vaciar" })).toEqual([]);
  });

  it("serializa y decodifica caracteres especiales en filtros", () => {
    const qs = serializarFiltros("Peña & Luz", "Soporte táctico");
    const params = new URLSearchParams(qs);
    expect(params.get("nombre")).toBe("Peña & Luz");
    expect(params.get("rol")).toBe("Soporte táctico");
  });
});
