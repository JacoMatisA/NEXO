# Registro de uso asistido por IA · NEXO

---

## Uso 1 · Normalización de IDs importados (sugerencia rechazada y corregida)

- **Prompt:** «Necesito una función en TypeScript `normalizarIds(valor: unknown): number[]` para limpiar una selección importada de IDs de héroes: debe devolver solo enteros positivos únicos en orden y devolver `[]` si la entrada no es un array.»
- **Fragmento recibido (propuesta de IA rechazada):**
  ```ts
  const normalizarIds = (valor: any) => valor.map(Number).filter(Boolean);
  ```
- **Revisión y motivo del rechazo:**
  1. Si `valor` no es un array (`null`, string, objeto), `.map` lanza `TypeError` en lugar de devolver `[]`.
  2. `Number("2")` convierte strings a `2` y `Number(true)` convierte booleanos a `1`, rompiendo el contrato de aceptar únicamente `number`.
  3. `.filter(Boolean)` solo descarta `0` y `NaN`, pero deja pasar negativos (`-3`) y decimales (`1.5`) porque son *truthy*.
  4. No elimina duplicados (`[2, 2]` se mantiene duplicado).
- **Corrección aplicada:** implementada en `packages/dominio/normalizarIds.ts` usando `Array.isArray`, `typeof item === "number"`, `Number.isInteger(item) && item > 0` y un `Set<number>` para deduplicar preservando orden sin mutar la entrada.
- **Prueba:** `tests/normalizarIds.test.ts` (3 casos en Vitest, incluido `[2, "2", 0, -3, 1.5, true, 2, 9] -> [2, 9]` y `Object.freeze` para verificar inmutabilidad). Se integró en `apps/web/app/equipos/page.tsx` únicamente para validar selecciones JSON importadas, sin ocultar errores del formulario.

---

## Uso 2 · Depuración del formato de error en respuestas HTTP de la API v2

- **Prompt:** «Al manejar respuestas HTTP de error con `fetch`, el mensaje de error aparece como `[object Object]` cuando la API responde JSON con `{ error: { codigo, mensaje } }`. ¿Cómo extraer el mensaje de forma segura en TypeScript estricto?»
- **Fragmento recibido:**
  ```ts
  const desdeError =
    typeof cuerpo?.error === "string"
      ? cuerpo.error
      : cuerpo?.error?.mensaje || cuerpo?.error?.message;
  ```
- **Revisión:** se verificó que la API docente responde `{ error: { codigo: "HTTP_400", mensaje: "..." } }`, pero un servidor intermedio podría devolver texto plano o HTML; por eso se mantuvo el bloque `try/catch` alrededor de `response.json()` con respaldo `Error HTTP ${response.status}` y se adjuntó la propiedad numérica `status`.
- **Prueba:** validación del editor en `apps/web/lib/servicios.ts`, `apps/web/lib/operaciones.ts` y `apps/web/lib/auth.ts`, más comprobación manual en `/equipos` y `/formacion/1` con respuestas `400`, `401` y `409`.

---

## Uso 3 · Resolución de alias `@dominio` en `vite.config.ts` en Windows sin `@types/node`

- **Prompt:** «En `labs/vite/vite.config.ts` necesito configurar un alias `@dominio` hacia `../../packages/dominio` que funcione en Windows sin instalar `@types/node`, porque `import { fileURLToPath } from "node:url"` marca error en VS Code.»
- **Fragmento recibido:**
  - Opción A (rechazada inicialmente en el proyecto): importar `fileURLToPath` desde `"node:url"` o instalar `@types/node`.
  - Opción B (aceptada): usar la API estándar `URL`:
    ```ts
    const dominioDir = decodeURIComponent(
      new URL("../../packages/dominio", import.meta.url).pathname
    ).replace(/^\/([A-Za-z]:)/, "$1");
    ```
- **Revisión:** se comprobó que `URL` existe tanto en el entorno DOM como en Node.js sin añadir dependencias nuevas, y que `.replace(/^\/([A-Za-z]:)/, "$1")` elimina únicamente la barra inicial de Windows (`/C:/...`) sin alterar rutas POSIX.
- **Prueba:** `npm run typecheck`, `npm run lint`, `npm run format:check` y `npm run build` en verde resolviendo `@dominio/*` en `labs/vite/src/useCatalogo.ts`.
