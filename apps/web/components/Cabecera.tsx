"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { cerrarSesion } from "../lib/auth";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, limpiarSesion } = useSesion();
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalir, setErrorSalir] = useState("");
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  async function onSalir() {
    if (!sesion) return;
    setSaliendo(true);
    setErrorSalir("");
    try {
      await cerrarSesion(sesion.token);
      limpiarSesion();
      router.push("/");
    } catch (e: unknown) {
      const status =
        e instanceof Error && "status" in e ? (e as { status?: number }).status : undefined;
      if (status === 401) {
        limpiarSesion();
        router.push("/ingresar");
      } else {
        setErrorSalir(e instanceof Error ? e.message : "No se pudo cerrar sesión");
      }
    } finally {
      setSaliendo(false);
    }
  }

  return (
    <header className="cabecera-app">
      <Link href="/" className="marca-bloque">
        <span className="marca">NEXO</span>
        <span className="marca-sub">Operations Network</span>
      </Link>
      <nav aria-label="Principal">
        {enlaces.map((enlace) => (
          <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace.href)}>
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className="sesion-app">
          <span>
            {sesion.usuario.usuario} ({sesion.usuario.rol})
          </span>
          <button
            type="button"
            className="boton-primario"
            onClick={() => void onSalir()}
            disabled={saliendo}
          >
            {saliendo ? "Saliendo…" : "Salir"}
          </button>
          {errorSalir && (
            <div role="alert">
              <span>{errorSalir}</span>{" "}
              <button type="button" onClick={() => void onSalir()}>
                Reintentar
              </button>
            </div>
          )}
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
