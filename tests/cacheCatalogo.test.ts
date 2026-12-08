import { describe, expect, it, vi } from "vitest";
import { crearCacheCatalogo } from "../apps/web/lib/cacheCatalogo";

describe("crearCacheCatalogo", () => {
  it("deduplica dos lecturas simultáneas en una sola carga y reutiliza el resultado", async () => {
    const cargar = vi.fn(async () => ["Voltaria", "Bruma"]);
    const cache = crearCacheCatalogo(cargar);

    const [a, b] = await Promise.all([cache.obtener(), cache.obtener()]);
    expect(cargar).toHaveBeenCalledTimes(1);
    expect(a).toEqual(["Voltaria", "Bruma"]);
    expect(b).toEqual(["Voltaria", "Bruma"]);

    const c = await cache.obtener();
    expect(cargar).toHaveBeenCalledTimes(1);
    expect(c).toEqual(["Voltaria", "Bruma"]);
  });

  it("fuerza una nueva carga tras invalidar()", async () => {
    let contador = 0;
    const cargar = vi.fn(async () => `v${++contador}`);
    const cache = crearCacheCatalogo(cargar);

    expect(await cache.obtener()).toBe("v1");
    cache.invalidar();
    expect(await cache.obtener()).toBe("v2");
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("no guarda errores y permite reintentar", async () => {
    const cargar = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("Fallo temporal"))
      .mockResolvedValueOnce("ok");
    const cache = crearCacheCatalogo(cargar);

    await expect(cache.obtener()).rejects.toThrow("Fallo temporal");
    expect(await cache.obtener()).toBe("ok");
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("evita que una petición pendiente anterior sobrescriba la caché tras invalidar()", async () => {
    let resolverPrimera!: (v: string) => void;
    const primera = new Promise<string>((r) => {
      resolverPrimera = r;
    });
    const cargar = vi
      .fn<() => Promise<string>>()
      .mockReturnValueOnce(primera)
      .mockResolvedValueOnce("nueva");
    const cache = crearCacheCatalogo(cargar);

    const p1 = cache.obtener();
    cache.invalidar();
    const p2 = cache.obtener();

    expect(await p2).toBe("nueva");
    resolverPrimera("vieja");
    await p1;

    expect(await cache.obtener()).toBe("nueva");
    expect(cargar).toHaveBeenCalledTimes(2);
  });
});
