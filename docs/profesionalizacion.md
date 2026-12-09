# Profesionalización frontend · NEXO (Paso 29)

## 1. Registro de incidencias reales y resolución

| Fecha / Paso | Incidencia detectada | Causa raíz | Solución aplicada |
|---|---|---|---|
| Paso 26 (IA) | Sugerencia de IA `valor.map(Number).filter(Boolean)` aceptaba datos inválidos (`"2"`, `true`, `-3`, `1.5`, duplicados) y fallaba si no llegaba un array. | Coerción implícita de `Number` y falta de validación de tipo/enteros positivos. | Se rechazó la sugerencia y se implementó `normalizarIds(valor: unknown)` con `Array.isArray`, `Number.isInteger`, `> 0` y `Set`, cubierta en `tests/normalizarIds.test.ts`. |
| Paso 27 (CI/CD) | El job `verificar-web` falló en GitHub Actions (`Calidad/verificar-web`) bloqueando el PR antes del build. | `eslint` de Next.js 16.5 / React 19 detectó 3 llamadas síncronas a `setState` dentro de `useEffect` (`react-hooks/set-state-in-effect`) en `equipos/page.tsx`, `DetalleMisionGraphQL.tsx` y `FiltrosCatalogo.tsx`. | Se movieron las actualizaciones de estado a los callbacks asíncronos (`.then`/`.catch`/`.finally`) con bandera `activo` de limpieza. CI pasó en verde en el siguiente push. |
| Paso 28 (Despliegue) | `npm run format:check` falló en los archivos nuevos del script de prueba de humo. | Diferencias de formato frente a `.prettierrc` en `scripts/comprobarPublicacion.ts` y `tests/comprobarPublicacion.test.ts`. | Se ejecutó `npx prettier --write` y se verificó `lint`, `format:check`, `typecheck` y `vitest run` en verde. |

---

## 2. Prueba del README desde cero, feedback y mejora aplicada

- **Quién probó el README:** Jacobo Ossa
- **Feedback recibido:** al revisar las instrucciones de instalación para `apps/web`, la raíz (`labs/vite`) y `labs/signals`, surgió la duda de si era necesario crear o clonar varios repositorios separados para cada ambiente ejecutable.
- **Mejora realizada tras el feedback:** se agregó una nota explícita al inicio de la sección *Instalación y ejecución desde cero* en `README.md` aclarando que los tres entornos conviven dentro de **un único repositorio** (`nexo-taller/`) en rutas separadas, cada uno con su propio `package.json` y `package-lock.json`, sin requerir repositorios adicionales.
