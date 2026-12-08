import { afterEach, describe, expect, it, vi } from "vitest";
import { comprobarPublicacion } from "../scripts/comprobarPublicacion";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("comprobarPublicacion", () => {
  it("normaliza barras finales y devuelve lista true si ambas responden 200", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ status: 200 });
    vi.stubGlobal("fetch", fetchMock);

    const resultado = await comprobarPublicacion(
      "https://nexo-web.vercel.app///",
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/"
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://nexo-web.vercel.app/catalogo"
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/salud"
    );
    expect(resultado).toEqual({ lista: true, frontend: 200, api: 200 });
  });

  it("devuelve lista false si la API responde 503 y conserva ambos códigos", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ status: 200 })
      .mockResolvedValueOnce({ status: 503 });
    vi.stubGlobal("fetch", fetchMock);

    const resultado = await comprobarPublicacion(
      "https://nexo-web.vercel.app",
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
    );

    expect(resultado).toEqual({ lista: false, frontend: 200, api: 503 });
  });

  it("usa null en error de red del frontend y comprueba la API de todos modos", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce({ status: 200 });
    vi.stubGlobal("fetch", fetchMock);

    const resultado = await comprobarPublicacion(
      "https://nexo-caido.vercel.app",
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
    );

    expect(resultado).toEqual({ lista: false, frontend: null, api: 200 });
  });
});
