// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EstadoCatalogo } from "../labs/vite/src/EstadoCatalogo";

afterEach(cleanup);

describe("EstadoCatalogo", () => {
  it("muestra estado de carga accesible", () => {
    render(
      <EstadoCatalogo
        estado="cargando"
        heroes={[]}
        onReintentar={() => {}}
        onSeleccionar={() => {}}
      />
    );
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("muestra alerta de error y llama onReintentar", () => {
    const onReintentar = vi.fn();
    render(
      <EstadoCatalogo
        estado="error"
        heroes={[]}
        error="Error de red"
        onReintentar={onReintentar}
        onSeleccionar={() => {}}
      />
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Error de red");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onReintentar).toHaveBeenCalledTimes(1);
  });

  it("muestra estado vacío cuando no hay héroes", () => {
    render(
      <EstadoCatalogo
        estado="listo"
        heroes={[]}
        onReintentar={() => {}}
        onSeleccionar={() => {}}
      />
    );
    expect(screen.getByText("Sin héroes")).toBeInTheDocument();
  });

  it("muestra botones por héroe y llama onSeleccionar con su id", () => {
    const onSeleccionar = vi.fn();
    render(
      <EstadoCatalogo
        estado="listo"
        heroes={[{ id: 37, nombre: "Raíz" }]}
        onReintentar={() => {}}
        onSeleccionar={onSeleccionar}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Raíz" }));
    expect(onSeleccionar).toHaveBeenCalledWith(37);
  });
});
