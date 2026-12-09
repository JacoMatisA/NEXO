# Instalación reproducible · NEXO (Paso 01)

## Requisitos
- **Node.js 22.12 o superior** (verificado en CI con Node 22 y en local con Node 24).
- **npm** con soporte para `npm ci` (instalación limpia y reproducible desde `package-lock.json`).

## Instalación de los 3 entornos del repositorio

Cada entorno dentro de `nexo-taller/` conserva su propio `package.json` y `package-lock.json`:

1. **Raíz (`labs/vite`, `packages/dominio`, pruebas Vitest y Playwright):**
   ```bash
   npm ci
   ```
2. **Aplicación principal (`apps/web` · Next.js 16.5):**
   ```bash
   npm --prefix apps/web ci
   ```
3. **Laboratorio aislado de Signals (`labs/signals`):**
   ```bash
   npm --prefix labs/signals ci
   ```

## Por qué `npm ci` en lugar de `npm install`
- `npm ci` instala las versiones exactas fijadas en `package-lock.json`, borra cualquier `node_modules` inconsistente y falla si `package.json` y `package-lock.json` no coinciden.
- Es el mismo comando que ejecuta GitHub Actions en `.github/workflows/ci.yml` para garantizar que lo que funciona en local funcione igual en CI y producción.
