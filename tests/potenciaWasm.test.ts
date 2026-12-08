import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  calcularPotenciaEquipo,
  cargarMotorPotencia,
  mediaJS,
  type FuncionMedia,
} from "../labs/vite/src/potenciaWasm";
import { resumirEquipo } from "../packages/dominio/resumir";
import type { Heroe } from "../packages/dominio/tipos";

async function cargarMediaWasmDesdeDisco(): Promise<FuncionMedia> {
  const bytes = readFileSync(
    resolve(process.cwd(), "labs/vite/public/potencia.wasm")
  );
  const { instance } = await WebAssembly.instantiate(bytes);
  return instance.exports.media as FuncionMedia;
}

describe("potencia WebAssembly y paridad con JS", () => {
  it("calcula media exacta en WASM igual que en JS sin redondear antes", async () => {
    const mediaWasm = await cargarMediaWasmDesdeDisco();

    expect(mediaWasm(60, 61, 61)).toBeCloseTo(mediaJS(60, 61, 61), 12);
    expect(mediaWasm(60, 61, 61)).toBeCloseTo(60.666666666666664, 12);
    expect(mediaWasm(0, 0, 0)).toBe(0);
    expect(mediaWasm(10.5, 20.5, 30.5)).toBeCloseTo(
      mediaJS(10.5, 20.5, 30.5),
      12
    );
  });

  it("mantiene paridad total entre WASM, JS y resumirEquipo al sumar y redondear al final", async () => {
    const mediaWasm = await cargarMediaWasmDesdeDisco();
    const equipo: Heroe[] = [
      {
        id: 1,
        nombre: "A",
        rol: "Vanguardia",
        coste: 30,
        fuerza: 60,
        inteligencia: 61,
        velocidad: 61,
      },
      {
        id: 2,
        nombre: "B",
        rol: "Control",
        coste: 30,
        fuerza: 70,
        inteligencia: 71,
        velocidad: 71,
      },
      {
        id: 3,
        nombre: "C",
        rol: "Soporte",
        coste: 30,
        fuerza: 80,
        inteligencia: 80,
        velocidad: 79,
      },
    ];

    const potenciaWasm = calcularPotenciaEquipo(equipo, mediaWasm);
    const potenciaJs = calcularPotenciaEquipo(equipo, mediaJS);
    const resumen = resumirEquipo(equipo);

    expect(potenciaWasm).toBe(potenciaJs);
    expect(potenciaWasm).toBe(resumen.potencia);
  });

  it("usa fallback JavaScript cuando la carga de WASM falla", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("Sin red"));
    try {
      const motor = await cargarMotorPotencia("/no-existe.wasm");
      expect(motor.motor).toBe("js-fallback");
      expect(motor.error).toContain("Sin red");
      expect(motor.media(60, 61, 61)).toBeCloseTo(mediaJS(60, 61, 61), 12);
    } finally {
      fetchMock.mockRestore();
    }
  });
});
