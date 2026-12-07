"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useSesion } from "../../context/sesion";
import { iniciarSesion, obtenerUsuarioActual, registrarUsuario } from "../../lib/auth";

export default function Ingresar() {
  const router = useRouter();
  const { guardarSesion } = useSesion();
  const [modo, setModo] = useState<"login" | "registro">("login");
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError("");
    try {
      const credenciales = { usuario: usuario.trim(), clave };
      const sesion =
        modo === "login"
          ? await iniciarSesion(credenciales)
          : await registrarUsuario(credenciales);
      const usuarioActual = await obtenerUsuarioActual(sesion.token);
      guardarSesion({ ...sesion, usuario: usuarioActual });
      router.push("/");
    } catch (e: unknown) {
      const status =
        e instanceof Error && "status" in e ? ` (${(e as { status?: number }).status})` : "";
      setError(`${e instanceof Error ? e.message : String(e)}${status}`);
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="pagina">
      <h1>{modo === "login" ? "Ingresar" : "Crear cuenta"}</h1>
      <div>
        <button
          type="button"
          onClick={() => {
            setModo("login");
            setError("");
          }}
          disabled={modo === "login"}
        >
          Ya tengo cuenta
        </button>{" "}
        <button
          type="button"
          onClick={() => {
            setModo("registro");
            setError("");
          }}
          disabled={modo === "registro"}
        >
          Registrar cuenta nueva
        </button>
      </div>

      <form onSubmit={onSubmit}>
        <div>
          <label htmlFor="alias">Alias</label>
          <input
            id="alias"
            name="usuario"
            type="text"
            autoComplete="username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            placeholder="mi_alias"
            required
          />
        </div>
        <div>
          <label htmlFor="clave">Clave</label>
          <input
            id="clave"
            name="clave"
            type="password"
            autoComplete={modo === "login" ? "current-password" : "new-password"}
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            placeholder="Mínimo 10 caracteres"
            required
          />
        </div>
        <button type="submit" className="boton-primario" disabled={cargando}>
          {cargando ? "Ingresando…" : modo === "login" ? "Ingresar" : "Registrar"}
        </button>
      </form>

      {cargando && <p role="status">Ingresando…</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
        </div>
      )}
    </main>
  );
}
