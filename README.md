# NEXO · Aplicación Frontend

Aplicación web para la gestión de héroes, equipos y misiones del taller NEXO, construida de forma incremental en TypeScript, React, Vite y Next.js (App Router), consumiendo la API docente v1/v2 sin implementar backend ni base de datos propios.

- **Aplicación publicada (HTTPS):** https://nexo-silk-theta.vercel.app
- **Documentación de entrega:**
  - Índice de 29 pasos: `docs/evidencias.md`
  - Publicación, prueba de humo y rollback: `docs/despliegue.md`
  - Registro de uso de IA: `docs/ia.md`
  - Incidencias y feedback del README: `docs/profesionalizacion.md`

---

## Requisitos previos

- **Node.js 22.12 o superior** (recomendado Node 22 LTS o 24).
- **npm** incluido con Node.js.
- **Git** para clonar el repositorio.

---

## Instalación y ejecución desde cero

> **Nota sobre la estructura:** todo el proyecto vive en **un único repositorio** (no hace falta clonar ni crear repositorios aparte). Los tres entornos ejecutables (`apps/web`, el laboratorio raíz `labs/vite` y `labs/signals`) conviven en carpetas distintas dentro de `nexo-taller/`, cada uno con su propio `package.json` y `package-lock.json`.

### 1. Clonar el repositorio

```bash
git clone https://github.com/JacoMatisA/nexo-taller.git
cd nexo-taller
```

### 2. Aplicación principal (`apps/web` · Next.js 16.5)

Crea el archivo `apps/web/.env.local` con la URL de la API docente v2 (no se sube a Git):

```env
NEXT_PUBLIC_NEXO_API=https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2
```

Instala dependencias de forma reproducible y levanta el servidor local:

```bash
npm --prefix apps/web ci
npm --prefix apps/web run dev
```

Abre `http://localhost:3000`. Rutas principales:
- `/catalogo` (catálogo SSR con filtros cliente)
- `/heroes/1` (detalle dinámico de héroe)
- `/info` (página estática)
- `/ingresar` (registro e inicio de sesión; token solo en memoria)
- `/equipos` (CRUD de equipos y asignaciones + importación segura JSON)
- `/formacion/1` (detalle de misión con GraphQL y caché pública)

### 3. Laboratorio raíz (`labs/vite` + `packages/dominio` + pruebas Vitest)

```bash
npm ci
npm run dev
```

Abre la URL que indica Vite (por defecto `http://localhost:5173`).

### 4. Laboratorio aislado de Signals (`labs/signals`)

```bash
npm --prefix labs/signals ci
npm --prefix labs/signals run dev
```

---

## Verificación de calidad y pruebas

Ejecuta los mismos controles que corre GitHub Actions (`.github/workflows/ci.yml`):

```bash
# Raíz (lint, formato, tipos, pruebas unitarias/componentes y build Vite)
npm run lint
npm run format:check
npm run typecheck
npm test -- --run
npm run build

# Aplicación Next.js (lint, tipos y build)
npm --prefix apps/web run lint
npx --prefix apps/web tsc --noEmit
npm --prefix apps/web run build

# Laboratorio Signals (lint y build)
npm --prefix labs/signals run lint
npm --prefix labs/signals run build

# Prueba de humo sobre la publicación en Vercel (Node.js)
node scripts/comprobarPublicacion.ts https://nexo-silk-theta.vercel.app https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2
```

---

## Estructura del repositorio

```text
nexo-taller/
  apps/web/           Aplicación principal Next.js (App Router) publicada en Vercel
  packages/dominio/   Tipos, esquemas Zod y lógica pura compartida (incl. revisarEntrega.ts)
  labs/vite/          Laboratorio inicial Vite + React + WebAssembly (pasos 1–14 y 24)
  labs/signals/       Laboratorio aislado con Preact Signals (paso 23)
  wasm/               Código fuente WebAssembly Text (potencia.wat)
  scripts/            Prueba de humo Node.js (comprobarPublicacion.ts)
  tests/              Pruebas unitarias/componentes (Vitest) y recorrido E2E (Playwright)
  .github/workflows/  Pipeline CI (Calidad: verificar, verificar-web, verificar-signals)
  docs/               Evidencias, despliegue, uso de IA y profesionalización
```

---

## Decisiones técnicas clave

- **Next.js App Router (`apps/web`):** permite renderizar `/catalogo` y `/heroes/[id]` en el servidor (SSR), manejar recargas directas sin 404 y usar archivos de convención (`loading.tsx`, `error.tsx`, `not-found.tsx`).
- **Seguridad de sesión:** el token de autenticación se guarda únicamente en memoria (`React Context`), nunca en `localStorage` ni cookies, y se limpia automáticamente ante respuestas `401`. El rol (`operador` / `coordinador`) lo valida siempre el backend.
- **Tipado estricto y validación en ejecución:** TypeScript en modo `strict: true` sin `any` ni `as` sobre respuestas externas; validación con Zod y type guards puros (`esEquipo`, `normalizarIds`).
- **Caché pública aislada:** `cacheCatalogoPublico` solo almacena el catálogo público con deduplicación en vuelo y contador de versión (`version`) para descartar respuestas tardías tras `invalidar()`.
- **CI/CD con 3 jobs paralelos:** `.github/workflows/ci.yml` valida raíz, `apps/web` y `labs/signals` con `npm ci` sin ignorar errores, y `main` exige los 3 checks antes de fusionar.

---

## Licencia y recursos

- **Código del proyecto:** uso educativo desarrollado para el reto NEXO (Universidad de Caldas).
- **Dependencias open-source:** React, Next.js, Vite, TypeScript, Zod, Vitest, React Hook Form, Preact Signals y ESLint/Prettier se utilizan bajo sus respectivas licencias MIT/Apache-2.0.
- **Catálogo, API docente y arte original:** proporcionados por la docente en `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1/catalogo` y `/api/nexo/v2` exclusivamente para uso educativo en el reto NEXO.
