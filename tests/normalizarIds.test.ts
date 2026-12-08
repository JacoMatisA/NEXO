import { describe, expect, it } from "vitest";
import { normalizarIds } from "../packages/dominio/normalizarIds";

describe("normalizarIds", () => {
  it("conserva solo enteros positivos únicos en orden y descarta strings, booleanos, cero, negativos y decimales", () => {
    const entrada = Object.freeze([2, "2", 0, -3, 1.5, true, 2, 9]);
    expect(normalizarIds(entrada)).toEqual([2, 9]);
    expect(entrada).toEqual([2, "2", 0, -3, 1.5, true, 2, 9]);
  });

  it("devuelve [] cuando la entrada no es un array", () => {
    expect(normalizarIds(null)).toEqual([]);
    expect(normalizarIds(undefined)).toEqual([]);
    expect(normalizarIds("2,9")).toEqual([]);
    expect(normalizarIds({ ids: [1, 2] })).toEqual([]);
    expect(normalizarIds(42)).toEqual([]);
  });

  it("descarta NaN, Infinity y conserva el orden de primera aparición", () => {
    expect(
      normalizarIds([Number.NaN, Number.POSITIVE_INFINITY, 9, 3, 9, 1, 3])
    ).toEqual([9, 3, 1]);
  });
});
