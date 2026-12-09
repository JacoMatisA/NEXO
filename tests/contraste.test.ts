import { describe, expect, it } from "vitest";
import { contraste, cumpleAA, luminancia } from "../packages/estilos/contraste";

const PALETA = {
  fondo: "#0c181a",
  superficie: "#142426",
  borde: "#304243",
  bordeFuerte: "#6d897a",
  texto: "#eef1e8",
  textoSuave: "#c0d0c6",
  textoTenue: "#a4b5b3",
  acentoLima: "#c9ee85",
  acentoOro: "#dfc48a",
  sobreAcento: "#142320",
};

describe("contraste WCAG", () => {
  it("calcula 21 para negro sobre blanco en cualquier orden y distingue texto grande", () => {
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  });

  it("rechaza códigos hexadecimales inválidos", () => {
    expect(() => luminancia("#fff")).toThrow();
    expect(() => luminancia("c9ee85")).toThrow();
    expect(() => luminancia("#zzzzzz")).toThrow();
    expect(() => contraste("#12345", "#ffffff")).toThrow();
  });

  it("verifica que los textos de NEXO sobre superficie cumplen AA", () => {
    expect(cumpleAA(PALETA.texto, PALETA.superficie)).toBe(true);
    expect(cumpleAA(PALETA.textoSuave, PALETA.superficie)).toBe(true);
    expect(cumpleAA(PALETA.textoTenue, PALETA.superficie)).toBe(true);
  });

  it("verifica acento sobre fondo y texto sobre acento en lima y oro", () => {
    expect(contraste(PALETA.acentoLima, PALETA.fondo)).toBe(13.82);
    expect(cumpleAA(PALETA.acentoLima, PALETA.fondo)).toBe(true);
    expect(cumpleAA(PALETA.acentoOro, PALETA.fondo)).toBe(true);

    expect(cumpleAA(PALETA.sobreAcento, PALETA.acentoLima)).toBe(true);
    expect(cumpleAA(PALETA.sobreAcento, PALETA.acentoOro)).toBe(true);
  });

  it("confirma por qué los campos usan --color-borde-fuerte en lugar de --color-borde", () => {
    expect(contraste(PALETA.borde, PALETA.fondo)).toBe(1.71);
    expect(contraste(PALETA.bordeFuerte, PALETA.fondo)).toBeGreaterThanOrEqual(
      3
    );
  });
});
