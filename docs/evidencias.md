# Evidencias de NEXO

Cada tema responde cuatro preguntas: **qué** se pidió, **dónde** está en el código, **cómo** se comprueba y **qué decidiste**. Todo corresponde a los commits entregados en el repositorio.

---

## Módulo 3 · Gestores de paquetes

**Requisito:** inicializar el entorno local del proyecto con dependencias reproducibles y scripts de desarrollo, verificación y compilación.

**Dónde:**
- `package.json` → scripts `dev`, `build`, `preview` y `typecheck`, más las dependencias (`react`, `react-dom`, `zod`, `typescript`, `vite`, `@vitejs/plugin-react`).
- `package-lock.json` → lockfile generado con `npm install` que fija las versiones exactas instaladas.

**Cómo se comprueba:**
- `npm run dev` levanta el servidor local de Vite apuntando a `labs/vite/vite.config.ts` y carga la base del catálogo sin errores.
- `npm run build` ejecuta `tsc --noEmit && vite build --config labs/vite/vite.config.ts` y genera `dist/` correctamente.

**Decisión propia:** se mantuvo `package-lock.json` versionado en el repositorio y se usaron los scripts centralizados en el `package.json` raíz para ejecutar Vite y TypeScript sobre `labs/vite/` sin duplicar configuraciones. Commit `2510c96`.

---

## Módulo 4 · Primer proyecto React y Vite

**Requisito:** crear el componente `TarjetaHeroe`, usarlo dentro del `.map()` del catálogo pasando `heroe` y `onReclutar`, mostrar el héroe seleccionado en pantalla, comprobar HMR cambiando el título y generar `dist/` con `build`.

**Dónde:**
- `labs/vite/src/TarjetaHeroe.tsx` → `TarjetaHeroe({ heroe, onReclutar })` muestra nombre, rol, coste y el botón `Reclutar`.
- `labs/vite/src/App.tsx` → estado `seleccionado` (línea 45), título `<h1>NEXO · Central</h1>` (línea 90) y renderizado del catálogo con `<TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={onReclutar} />` (línea 71).

**Cómo se comprueba:**
- Al ejecutar `npm run dev`, se renderizan las tarjetas del catálogo y al pulsar **Reclutar** aparece `Héroe seleccionado: <nombre>`.
- Al modificar el texto del `<h1>` en `App.tsx` con el servidor activo, Vite actualiza el título en vivo mediante HMR sin perder la selección actual.
- `npm run build` pasa `tsc --noEmit` y genera `dist/index.html` y los assets en `dist/assets/`.

**Decisión propia:** se añadió `key={heroe.id}` en el `.map()` y se tipó el estado `seleccionado` como `Heroe | null` para representar explícitamente el estado inicial sin selección y renderizar el aviso condicionalmente. Commit `3b237db` (PR `#1`, merge `34d2ef6`).

---

## Módulo 3 · TypeScript profundizado

**Requisito:** activar `strict: true`, reemplazar los estados separados de carga por la unión discriminada genérica `EstadoCarga<Heroe[]>`, usar un type guard sin `any`, validar el catálogo en tiempo de ejecución con Zod (incluyendo `id`, `nombre`, `rol`, `coste` y estadísticas) y comprobar el rechazo con un fixture donde `coste` es texto.

**Dónde:**
- `tsconfig.json`, línea 12 → `"strict": true`.
- `packages/dominio/estado.ts` → unión discriminada genérica `EstadoCarga<T>` y type guard `esObjeto(valor: unknown): valor is Record<string, unknown>`.
- `packages/dominio/esquemas.ts` → `esquemaHeroe`, `esquemaCatalogo` y `validarCatalogo(datos: unknown): Heroe[]`.
- `labs/vite/src/fixtureInvalido.ts` → `catalogoInvalido` con `coste: "100"` como texto para probar el rechazo.
- `labs/vite/src/useCatalogo.ts` → usa `EstadoCarga<Heroe[]>` y llama a `validarCatalogo(datos)` sobre la respuesta de la API (originalmente implementado directamente en `App.tsx` en el commit `ab19629` y luego extraído al hook).

**Cómo se comprueba:**
- En el commit `ab19629`, al pulsar el botón temporal **Probar fixture inválido** (que pasaba `catalogoInvalido` con `coste: "100"` a `validarCatalogo`), Zod rechazó la entrada y la UI mostró el mensaje de error en `<div role="alert">`; al pulsar **Reintentar** se cargó nuevamente el catálogo válido.
- `npm run typecheck` (`tsc --noEmit`) y `npm run build` pasan sin errores bajo `strict: true`.

**Decisión propia:** separé la validación de Zod en `packages/dominio/esquemas.ts` usando `esObjeto` sobre `unknown` antes de ejecutar `safeParse` para evitar cualquier uso de `any` y devolver un mensaje detallado con el campo que falló. En el commit `2b9a76e` se retiró el botón temporal de prueba de `App.tsx` para mantener limpia la interfaz. Commit `ab19629` (PR `#2`, merge `4a41abf`).

---

## Módulo 3 · Funciones flecha y anónimas

**Requisito:** implementar `filtrarHeroes(heroes, texto)` con función flecha sin distinguir mayúsculas ni minúsculas, pasar las pruebas del taller e integrarlo en `App.tsx` conectado a un `<input>` con `useState`.

**Dónde:**
- `packages/dominio/filtrar.ts` → `filtrarHeroes` normaliza `texto` con `.toLocaleLowerCase().trim()` y filtra con `.filter((heroe) => ...)`.
- `labs/vite/src/App.tsx` → estado `busqueda` (línea 46), cálculo `const visibles = filtrarHeroes(heroes, busqueda)` (línea 53), `<input type="search">` con `onChange={e => setBusqueda(e.target.value)}` (línea 69) y renderizado con `visibles.map(...)` (línea 71).

**Cómo se comprueba:**
- Las pruebas automáticas de `filtrarHeroes` pasaron en el editor del taller.
- En la app, escribir `BRUMA` o `bruma` deja visible únicamente a Bruma y actualiza el contador `visibles.length`; borrar el texto vuelve a mostrar todo el catálogo.
- `npm run typecheck` y `npm run build` pasan sin errores.

**Decisión propia:** en lugar de mantener un estado paralelo para la lista filtrada, derivé `visibles` directamente en cada render a partir de `heroes` y `busqueda`, aplicando `.trim()` para evitar que espacios accidentales vacíen el catálogo. Commit `2b9a76e` (PR `#3`, merge `203172d`).

---

## Módulo 3 · Recorrer arrays y objetos

**Requisito:** implementar `resumirEquipo(equipo)` sumando `coste` con `reduce`, calculando `potencia` como `Math.round` de la suma de `(fuerza + inteligencia + velocidad) / 3` redondeando solo al final, eliminando roles repetidos con `Set`, y mostrar el resumen en `App.tsx`.

**Dónde:**
- `packages/dominio/resumir.ts` → `resumirEquipo(equipo: Heroe[])` devuelve `{ coste, potencia, roles }`.
- `labs/vite/src/App.tsx`, líneas 16 y 22 → `const resumen = resumirEquipo(integrantes)` y renderizado de créditos y potencia en `VistaFormacion` (inicialmente conectado con `heroes.slice(0, 3)` en el commit `caadad1`).

**Cómo se comprueba:**
- Las pruebas del taller validaron los tres casos: equipo vacío (`coste: 0`, `potencia: 0`), tres héroes (`coste: 90`, `potencia: 211`) y `roles` sin duplicados.
- En la interfaz se muestran los créditos y la potencia calculados y `npm run typecheck` / `npm run build` pasan sin errores.

**Decisión propia:** se aplicó `Math.round()` una sola vez al final del `reduce` de potencia para evitar errores de redondeo acumulado por héroe, y se usó `[...new Set(equipo.map(heroe => heroe.rol))]` para devolver roles únicos en un array sin mutar el equipo. Commit `caadad1` (PR `#4`, merge `2a60f8c`).

---

## Módulo 3 · Spread y rest

**Requisito:** implementar `reclutar(equipo, heroe)` sin mutar el array (límite de 4 héroes y sin duplicados por `id`) y `sumarCreditos(...costes)` con parámetro rest, conectándolos a la interfaz en `App.tsx`.

**Dónde:**
- `packages/dominio/reclutar.ts` → `reclutar(equipo, heroe)` usa `[...equipo, heroe]` y `sumarCreditos(...costes: number[])` suma con `reduce`.
- `labs/vite/src/App.tsx`, línea 17 → `const totalCreditos = sumarCreditos(...integrantes.map(h => h.coste))` mostrado en la formación (en los commits `a5d9a07` y `219e9c2` se conectaron tanto `reclutar` como `sumarCreditos` en el encabezado de `App.tsx`).

**Cómo se comprueba:**
- Las pruebas de `reclutar` y `sumarCreditos` pasaron en la plataforma del taller.
- En la interfaz, el contador del equipo sube hasta un máximo de 4 héroes, pulsar dos veces el mismo héroe no lo duplica y el total de créditos se actualiza al sumar cada coste.
- `npm run typecheck` y `npm run build` pasan sin errores.

**Decisión propia:** además de mostrar `equipo.length` como pedía el paso base, conecté `sumarCreditos(...equipo.map(h => h.coste))` en la interfaz en el commit `219e9c2` para verificar visualmente el parámetro rest combinado con spread en ejecución real. Commits `a5d9a07` y `219e9c2` (PR `#5`, merge `0ff0d78`).

---

## Módulo 3 · JavaScript moderno

**Requisito:** separar módulos ES, implementar `etiquetaMision` usando destructuring sobre `mision ?? {}` y nullish coalescing (`??`) para conservar presupuesto `0` y nombre vacío `""`, usar optional chaining (`?.`) y añadir un `import()` dinámico con propósito verificable para cargar el detalle de la misión al abrirlo.

**Dónde:**
- `packages/dominio/etiqueta.ts` → `etiquetaMision(mision?)` desestructura `mision ?? {}` y aplica `?? "Sin misión"` y `?? 100`.
- `labs/vite/src/detalleMision.ts` → `obtenerDetalleMision(nombre)` usa optional chaining (`info?.descripcion`) y `??`.
- `labs/vite/src/App.tsx`, líneas 80–85 y 92–94 → calcula `etiqueta = etiquetaMision({ nombre: "Apagón en el puerto", presupuesto: 0 })`, la muestra en `<header>` y carga `./detalleMision` bajo demanda con `await import("./detalleMision")` al pulsar **Ver detalle de misión**.

**Cómo se comprueba:**
- Las pruebas de `etiquetaMision` pasaron en el editor (sin misión devuelve `"Sin misión"` / `100`, conserva presupuesto `0` y conserva nombre vacío `""`).
- En la app aparece `Misión: Apagón en el puerto · Presupuesto: 0 créditos` y al pulsar **Ver detalle de misión** se muestra la descripción cargada dinámicamente.
- En `npm run build`, Vite genera un chunk independiente `dist/assets/detalleMision-*.js` (~0.29 kB), comprobando la división de código del import dinámico.

**Decisión propia:** creé `labs/vite/src/detalleMision.ts` como módulo separado sin import estático en `App.tsx` precisamente para que Vite pudiera dividirlo en su propio chunk y hacer verificable el `import()` dinámico, y usé `??` en lugar de `||` porque `0` y `""` son valores válidos y no deben sustituirse. Commit `d8c6e2b` (PR `#6`, merge `dcec809`).

---

## Módulo 3 · Funciones síncronas y asíncronas

**Requisito:** implementar `cargarJSON<T>(url, signal?)` con `async/await` comprobando `response.ok` y propagando `AbortSignal`, y sustituir `fetch` en `App.tsx` conservando el manejo de errores y la limpieza con `controller.abort()`.

**Dónde:**
- `packages/dominio/cargar.ts` → `cargarJSON<T>(url: string, signal?: AbortSignal): Promise<T>` valida `if (!response.ok) throw new Error(...)` y devuelve `(await response.json()) as T`.
- `labs/vite/src/useCatalogo.ts`, líneas 14–22 → llama a `cargarJSON<unknown>(url, controller.signal)` y retorna `() => controller.abort()` (integrado primero en `App.tsx` en el commit `307dff3`).

**Cómo se comprueba:**
- Las pruebas del taller para `cargarJSON` pasaron los tres casos: devuelve JSON en respuesta `200`, rechaza respuestas `404` y propaga `signal` a `fetch`.
- En la app, el catálogo carga normalmente; ante una URL inexistente se muestra el bloque de error con botón **Reintentar**; al desmontar el componente la limpieza cancela la petición.
- `npm run typecheck` y `npm run build` pasan sin errores.

**Decisión propia:** pasé `unknown` como parámetro genérico (`cargarJSON<unknown>`) al llamarlo en la app para mantener obligatoria la validación posterior con Zod (`validarCatalogo`), evitando confiar únicamente en el tipado estático de TypeScript para datos externos. Commit `307dff3`.

---

## Módulo 4 · Hooks desde cero

**Requisito:** extraer la carga del catálogo a un hook propio (`useCatalogo`) con estado `cargando`, manejo de errores, botón de reintento y limpieza de efecto verificable en Network al desmontar el catálogo durante una petición lenta; conectar `equipoReducer` a `useReducer` y `Context`, sin memoización sin medición previa.

**Dónde:**
- `labs/vite/src/useCatalogo.ts` → hook propio `useCatalogo(url)` con `useState`, `useEffect`, `AbortController`, `cargando`, `error` y `reintentar`.
- `labs/vite/src/EquipoContext.tsx` → `EquipoProvider` y `useEquipo` usando `useReducer` y `createContext`.
- `labs/vite/src/App.tsx` → `Central` (botón **Ocultar catálogo / Mostrar catálogo**, líneas 96–98) y `VistaCatalogo` (consume `useCatalogo` y `useEquipo`, líneas 42–73).

**Cómo se comprueba:**
- Al ejecutar `npm run dev`, activar **Slow 3G** en DevTools → Network y pulsar **Mostrar catálogo** seguido de **Ocultar catálogo** antes de que responda la API, la petición `/catalogo` aparece con estado `(canceled)`.
- Los estados de carga (`Buscando héroes…`), error con botón **Reintentar**, recarga de catálogo y reclutamiento funcionan correctamente.
- `npm run typecheck` y `npm run build` pasan sin errores.

**Decisión propia:** separé `VistaCatalogo` en un componente hijo controlado por `mostrarCatalogo` para poder desmontar limpiamente el hook y comprobar `controller.abort()` en Network; además no añadí `useMemo` ni `useCallback` porque el catálogo es pequeño y no hay un cuello de botella medido que justifique complejidad extra. Commit `e2008b4` (PR `#8`, merge `f517eab`).

---

## Módulo 5 · Gestión de estado global

**Requisito:** implementar `equipoReducer` sobre `number[]` (acciones `añadir`, `retirar` y `vaciar`, límite de 4 IDs distintos sin mutación), reemplazar el estado anterior del equipo sin duplicarlo, compartir el reducer mediante `Context` entre catálogo y formación, y derivar los integrantes con `heroes.filter(h => ids.includes(h.id))` sin almacenar una copia del catálogo remoto en Context.

**Dónde:**
- `packages/dominio/equipoReducer.ts` → `Accion` y `equipoReducer(estado: number[], accion: Accion): number[]`.
- `labs/vite/src/EquipoContext.tsx` → `EquipoProvider` (`useReducer(equipoReducer, [])`) y `useEquipo()` exponiendo únicamente `{ ids, dispatch }`.
- `labs/vite/src/App.tsx` → `VistaCatalogo` despacha `{ tipo: "añadir", id: heroe.id }` (línea 50), `VistaFormacion` deriva `const integrantes = heroes.filter(h => ids.includes(h.id))` (línea 15) y despacha `retirar` y `vaciar` (líneas 31 y 35), y `Central` muestra `ids.length` en el encabezado (línea 95).

**Cómo se comprueba:**
- Las pruebas del taller para `equipoReducer` pasaron los tres casos: añade y retira IDs sin mutación, rechaza duplicados y un quinto ID, y vacía el equipo devolviendo `[]`.
- En la app, reclutar en `VistaCatalogo` y retirar o vaciar en `VistaFormacion` se refleja simultáneamente en ambas vistas y en el encabezado; al pulsar **Recargar catálogo**, la formación sigue consistente con los datos remotos recién cargados.
- `npm run typecheck` y `npm run build` pasan sin errores.

**Decisión propia:** reemplacé el reducer anterior basado en `Heroe[]` por `equipoReducer` basado únicamente en `number[]` para que `EquipoContext` no duplique objetos del catálogo remoto (`useCatalogo`). Así, toda actualización o recarga del servidor se refleja automáticamente al derivar `integrantes`. Commit `cd46bf9` (PR `#9`, merge `2a8530e`).

---

## Módulo 5 · Formatos de intercambio

**Requisito:** usar JSON para recursos, URLSearchParams para serializar y restaurar filtros compartibles (nombre y rol) sin concatenar texto manualmente, y dejar documentado el uso y límites de cada formato.

**Dónde:**
- packages/dominio/filtros.ts → serializarFiltros(nombre, rol) construye URLSearchParams y devuelve toString().
- labs/vite/src/App.tsx → inicialización de busqueda y rol leyendo new URLSearchParams(window.location.search), cálculo de consulta y enlace, <select> de rol y enlace <a href={enlace}>Compartir filtros</a>.
- packages/dominio/esquemas.ts y packages/dominio/cargar.ts → intercambio y validación en ejecución de recursos JSON con Zod.

**Cómo se comprueba:**
- Las pruebas de serializarFiltros pasaron en el editor (conserva ñ, espacios y & al decodificar, incluye nombre y rol, y admite filtros vacíos).
- En la app, al filtrar por nombre y rol y abrir <a href={enlace}>Compartir filtros</a> (o recargar con ?nombre=...&rol=...), los filtros se restauran automáticamente desde location.search.
- npm run typecheck y npm run build pasan sin errores.

**Decisión propia:** se usó URLSearchParams tanto para serializar (serializarFiltros) como para leer window.location.search al inicializar useState, evitando concatenación manual que rompe caracteres como &, espacios o tildes. Para recursos estructurados se usa JSON validado con Zod (porque JSON no valida tipos por sí solo), y URLSearchParams se limita a texto plano corto en la URL. Commit `1253755` (PR `#10`, merge `b03ffcf`).

---

## Módulo 4 · Componentes UI modernos

**Requisito:** implementar el componente reutilizable `EstadoCatalogo` con estados accesibles de carga (`role="status"`), error (`role="alert"` + botón `Reintentar`), vacío (`Sin héroes`) y lista de botones por héroe con callback `onSeleccionar(id)`, integrarlo en `App.tsx`, comprobar interacción con ratón y teclado, y verificar foco visible, contraste y diseño adaptable.

**Dónde:**
- `labs/vite/src/EstadoCatalogo.tsx` → `Props` y `EstadoCatalogo(props)` con las ramas `cargando`, `error`, lista vacía (`Sin héroes`) y botones por héroe.
- `labs/vite/src/App.tsx` → `onSeleccionar(id)`, estado `vistaCompacta` y renderizado de `<EstadoCatalogo />` para carga, error, estado vacío y vista compacta alternable con `<TarjetaHeroe />`.
- `labs/vite/src/style.css` → foco visible (`button:focus-visible`), contraste y grid adaptable (`.catalogo`).
- `packages/estilos/primitivos.css` y `packages/estilos/semanticos.css` → separación de tokens primitivos (`--nexo-*`) y semánticos (`--color-*`, `--fuente-*`) más el tema dorado `.tema-formacion`.
- `packages/estilos/escalas.css`, `packages/estilos/base.css`, `packages/estilos/contraste.ts` y `tests/contraste.test.ts` → escalas fluidas, base global y verificación automática WCAG AA de la paleta.
- `apps/web/app/globals.css`, `apps/web/app/layout.tsx` y `apps/web/components/TarjetaHeroe.module.css` → integración de tokens y fuentes (`DM Sans` + `Space Grotesk` con `next/font/google`) y CSS Modules de tarjeta sin colores escritos a mano.

**Cómo se comprueba:**
- Las pruebas automáticas de `EstadoCatalogo` pasaron en el editor (carga y error accesibles, lista vacía y nombres recibidos, y callbacks `onReintentar` y `onSeleccionar(id)`).
- En la app con `npm run dev`: en modo *Offline* muestra el error (`Failed to fetch`) con botón **Reintentar**; al filtrar sin coincidencias muestra `Sin héroes`; al pulsar **Vista compacta** muestra los botones por héroe accesibles con ratón y teclado (`Tab` + `Enter`/`Espacio`).
- `npm run typecheck` y `npm run build` pasan sin errores.

**Decisión propia:** se agregó un botón para alternar entre **Ver tarjetas** (`TarjetaHeroe`) y **Vista compacta** (`EstadoCatalogo`) de modo que los héroes no se dupliquen en pantalla y aun así se puedan comprobar los cuatro estados de `EstadoCatalogo` (carga, error, vacío y lista) en la interfaz real. Además, separar tokens primitivos (`primitivos.css`) de tokens semánticos (`semanticos.css`) desacopla los componentes de los colores concretos: todos consumen `var(--color-acento)`, `var(--color-acento-hover)` y `var(--color-foco)`, de modo que añadir la clase `.tema-formacion` en un contenedor cambia todo el acento de lima a dorado por herencia CSS sin duplicar reglas ni modificar ningún componente. Por último, `tests/contraste.test.ts` demostró que `--color-borde` (`#304243` sobre `#0c181a`) da solo `1.71` (suficiente para separadores decorativos, pero insuficiente para controles interactivos), por lo que los campos y botones secundarios usan `--color-borde-fuerte` (`#6d897a`), que supera el `3:1` de WCAG. Commit `b8564fb` (PR `#11`, merge `cc0b5b4`).

---

## Módulo 3 · Tooling y flujo de desarrollo

**Requisito:** configurar scripts completos en `package.json` (`dev`, `typecheck`, `lint`, `format:check`, `test` sin modo watch y `build` con comprobación de tipos), instalar y configurar ESLint, Prettier y Vitest, añadir alias de rutas, mantener `.env.example` sin secretos y evidenciar el flujo con Pull Request.

**Dónde:**
- `package.json` → los seis scripts requeridos (`dev`, `typecheck`, `lint`, `format:check`, `test`, `build`) más `preview`.
- `eslint.config.js` → configuración flat de ESLint 10 con `@eslint/js` y `typescript-eslint`.
- `.prettierrc` y `.prettierignore` → reglas y exclusiones de formato con Prettier.
- `vitest.config.ts` y `tests/dominio.test.ts` → configuración de Vitest (excluyendo `tests/e2e/`) y 3 pruebas unitarias de dominio.
- `labs/vite/vite.config.ts` y `tsconfig.json` → alias `@dominio/*` → `packages/dominio/*`, usado en `labs/vite/src/useCatalogo.ts`.
- `.env.example` → define `VITE_API_URL` sin secretos.

**Cómo se comprueba:**
- El contrato de scripts en `package.json` pasó la validación del editor.
- En local: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test` (3 de 3 pruebas en verde en `tests/dominio.test.ts`, terminando sin modo watch) y `npm run build` pasan sin errores.
- Flujo de ramas y revisión mediante Pull Request hacia `main`.

**Decisión propia:** se decidio excluir `plantillas/` y `tests/e2e/` en `eslint.config.js`, `.prettierignore` y `vitest.config.ts` para validar únicamente el código activo sin chocar con las pruebas E2E de Playwright; además se resolvio el alias `@dominio` en `labs/vite/vite.config.ts` usando `new URL("../../packages/dominio", import.meta.url)` en lugar de `node:url` para no requerir `@types/node`. Commit `5a2bcb9` (PR `#12`, merge `43c5c9e`).

---

## Módulo 3 · Testing frontend

**Requisito:** implementar `probarReducer(reducer)` para distinguir reducers válidos de versiones con errores (añadir, retirar, vaciar, duplicados, máximo cuatro y sin mutación), llevar los casos a `tests/equipo.test.ts` con Vitest contra `equipoReducer`, probar un componente con estados de carga y error con Testing Library, y dejar preparado Playwright para el recorrido E2E con autenticación en los módulos de Next.js.

**Dónde:**
- `tests/equipo.contrato.ts` → `probarReducer(reducer)` valida todas las reglas del reducer capturando errores y detectando mutaciones.
- `tests/equipo.test.ts` → 5 pruebas unitarias contra `packages/dominio/equipoReducer.ts` usando `Object.freeze` para detectar mutaciones accidentales y validando el contrato con `probarReducer`.
- `tests/EstadoCatalogo.test.tsx` → 4 pruebas de componente con `@testing-library/react`, `@testing-library/jest-dom` y `jsdom` cubriendo `cargando` (`role="status"`), `error` (`role="alert"` + `onReintentar`), estado vacío (`Sin héroes`) y selección (`onSeleccionar(37)`).
- `vitest.config.ts` → ejecuta `tests/**/*.test.{ts,tsx}` excluyendo `tests/e2e/**`.

**Cómo se comprueba:**
- `probarReducer` pasó la validación del editor del taller frente a implementaciones correctas y defectuosas.
- `npm test` (`vitest run`) → 3 archivos, **12 de 12 pruebas en verde** (`tests/equipo.test.ts`, `tests/dominio.test.ts` y `tests/EstadoCatalogo.test.tsx`).
- `npm run lint`, `npm run format:check` y `npm run typecheck` pasan sin errores.
- Nota: el recorrido E2E de inicio de sesión, creación, persistencia y caso negativo de autorización con `@playwright/test` (ya instalado) se conectará al levantar la app Next.js con autenticación en los siguientes pasos.

**Decisión propia:** se uso `Object.freeze` sobre el estado inicial en `tests/equipo.test.ts` para garantizar que cualquier mutación accidental (`push`/`splice`) falle de inmediato, se activó `jsdom` solo por directiva en `tests/EstadoCatalogo.test.tsx` para mantener veloces las pruebas de dominio en Node, y se agregó `"endOfLine": "auto"` en `.prettierrc` para evitar falsos positivos de CRLF/LF en Windows. Commit `9375d77` (PR `#13`, merge `0ef3c63`).

---

## Módulo 4 · Meta-frameworks

**Requisito:** implementar `rutaHeroe(id)` (rechazando cero, negativos y decimales) y `EnlaceHeroe({ heroe })`, crear `apps/web` con Next.js App Router y el esqueleto de `plantillas/web/`, usar `EnlaceHeroe` en el catálogo, crear `loading.tsx`, `error.tsx` y `not-found.tsx`, comprobar navegación y recarga directa de `/heroes/[id]`, y registrar una decisión de arquitectura comparando Next.js con otra opción estudiada.

**Dónde:**
- `apps/web/components/EnlaceHeroe.tsx` → `rutaHeroe(id)` (valida entero positivo y retorna `/heroes/${id}`) y `EnlaceHeroe({ heroe })` usando `Link` de `next/link`.
- `apps/web/app/catalogo/page.tsx` → renderiza `EnlaceHeroe` para navegar a `/heroes/[id]` conservando el marcador `<Pendiente>` de los pasos 16, 17 y 25.
- `apps/web/app/heroes/[id]/page.tsx` → ruta dinámica que valida `id` con `rutaHeroe(Number(id))` y llama a `notFound()` de `next/navigation` si el ID no es válido.
- `apps/web/app/layout.tsx`, `apps/web/app/loading.tsx`, `apps/web/app/error.tsx`, `apps/web/app/not-found.tsx` y `apps/web/app/heroes/[id]/not-found.tsx` → layout compartido y convenciones de carga (`role="status"`), error (`"use client"`, `role="alert"` + `reset`) y 404.
- `apps/web/.env.example` y `apps/web/.env.local` → configuración de entorno para la app Next.js.

**Cómo se comprueba:**
- `rutaHeroe` y `EnlaceHeroe` pasaron la validación del editor del taller (distintos IDs, rechazo de cero/negativos/decimales y enlace con nombre y destino).
- `npm --prefix apps/web run build` (`next build` con Next.js 16.5.0 Turbopack) compiló sin errores de TypeScript y generó las 8 rutas (`/`, `/catalogo`, `/heroes/[id]`, `/formacion/[id]`, `/equipos`, `/ingresar`, `/coordinacion` y `/_not-found`).
- En `cd apps/web && npm run dev`: navegar desde `/catalogo` a `/heroes/73` y recargar directamente funciona; abrir `/heroes/0` o `/heroes/abc` muestra `apps/web/app/heroes/[id]/not-found.tsx`.
- En la raíz del repo: `npm run lint`, `npm run format:check` y `npm run test` (12 de 12 en verde) siguen pasando sin errores tras ignorar `apps/` en `eslint.config.js` y `.prettierignore`.

**Decisión propia:** se eligió **Next.js (App Router)** frente a mantener una **SPA pura con Vite + React Router** porque NEXO requiere renderizado en servidor para catálogo y expedientes (`/heroes/[id]`), enrutamiento basado en archivos con convenciones nativas para `layout.tsx`, `loading.tsx`, `error.tsx` y `not-found.tsx`, y rutas dinámicas que responden correctamente al recargar directamente sin configuración extra de servidor. El costo es mayor complejidad inicial y separación servidor/cliente, pero simplifica los siguientes pasos de rendering, caché, autenticación y despliegue. Commit `d7d3e70` (PR `#14`, merge `1721533`).

---

## Módulo 4 · Arquitecturas de rendering

**Requisito:** implementar `cargarCatalogoServidor(api)` consultando `GET {api}/catalogo` con `cache: "no-store"`, normalizando barra final y propagando errores HTTP (con status numérico) y de red; invocarla en `apps/web/app/catalogo/page.tsx` (Server Component / SSR), pasar los héroes a un componente cliente para filtrar, añadir `loading.tsx` y `error.tsx`, demostrar una página SSG de información, composición RSC + cliente y el planificador CSR, y documentar qué llega al HTML y qué JavaScript se hidrata.

**Dónde:**
- `apps/web/lib/catalogoServidor.ts` → `cargarCatalogoServidor(api)` normaliza la barra final, llama `fetch(..., { cache: "no-store" })` y lanza `Error` con `status` numérico ante fallos HTTP.
- `apps/web/app/catalogo/page.tsx` → componente de servidor (`export const dynamic = "force-dynamic"`, SSR) que invoca `cargarCatalogoServidor(API_NEXO)` y pasa `heroes` al componente cliente `<FiltrosCatalogo heroes={heroes} />` envuelto en `<Suspense>`.
- `apps/web/components/FiltrosCatalogo.tsx` → componente cliente (`"use client"`) que hidrata búsqueda por nombre (`filtrarHeroes`), filtro por rol, lectura/escritura de `URLSearchParams` (`useSearchParams`, `serializarFiltros`) y renderiza `<TarjetaHeroe />`.
- `apps/web/components/TarjetaHeroe.tsx` → muestra nombre con `<EnlaceHeroe />`, rol, coste y estadísticas.
- `apps/web/app/catalogo/loading.tsx` y `apps/web/app/catalogo/error.tsx` → estados de carga (`role="status"`) y error (`"use client"`, `role="alert"` + `reset`) propios de `/catalogo`.
- `apps/web/app/info/page.tsx` → página informativa estática (**SSG**, prerenderizada en build sin JS cliente propio).

**Cómo se comprueba:**
- `cargarCatalogoServidor` pasó la validación del editor del taller (usa URL recibida y `no-store`, devuelve datos sin fijarlos y propaga errores HTTP y de red).
- `npm --prefix apps/web run build` (`next build`) marca `/info` como `○ (Static)` (SSG) y `/catalogo` como `ƒ (Dynamic)` (SSR).
- En `cd apps/web && npm run dev`: al abrir `/catalogo` y revisar el HTML inicial (*Ver código fuente* o `curl`), los nombres, roles, costes y enlaces `/heroes/[id]` ya llegan renderizados desde el servidor; en el navegador se hidrata únicamente `FiltrosCatalogo` (y `Proveedores`) para filtrar en vivo sin volver a consultar la API.

**Decisión propia:** se marcó `/catalogo` con `export const dynamic = "force-dynamic"` junto a `cache: "no-store"` para garantizar SSR real en cada petición y evitar prerenderizado estático con datos obsoletos, mientras `/info` se dejó 100 % estática (SSG) sin `"use client"`. Además se hizo `heroes = []` opcional en `FiltrosCatalogo` para no romper `app/formacion/[id]/page.tsx` mientras se completa en pasos posteriores. Commit `703898e`.

---

## Módulo 5 · Servicios web

**Requisito:** implementar `obtenerHeroes(pagina)` (`GET /heroes?pagina={pagina}`), `obtenerHeroe(id)` (`GET /heroes/{id}`) y `crearEquipo(token, datos)` (`POST /equipos` con `Content-Type: application/json` y `Authorization: Bearer <token>`) sobre `/api/nexo/v2`, propagando errores HTTP con mensaje de la API (`error.mensaje`) y `status` numérico y errores de red sin `status`, y conectarlos a catálogo, detalle y formulario con carga, error, reintento y resultado.

**Dónde:**
- `apps/web/lib/servicios.ts` → `Pagina<T>`, `EntradaEquipo`, `Equipo`, `leerError`, `obtenerHeroes(pagina)`, `obtenerHeroe(id)` y `crearEquipo(token, datos)` usando `API_NEXO` de `apps/web/lib/config.ts`.
- `apps/web/app/catalogo/page.tsx` → recorre las páginas con `obtenerHeroes(pagina)` hasta que `next` es `null` y pasa todos los héroes a `<FiltrosCatalogo />`.
- `apps/web/app/heroes/[id]/page.tsx` → llama a `obtenerHeroe(Number(id))`, muestra nombre, rol, coste y estadísticas (`Object.entries`), y llama `notFound()` ante un `404` o ID inválido.
- `apps/web/components/PanelEquipo.tsx` → formulario conectado a `crearEquipo(token, datos)` con estados de carga (`Guardando…`), error (`role="alert"` + botón **Reintentar**) y resultado (`id`, `nombre`, `coste`, `potencia`), sin almacenar ningún token en el repositorio.

**Cómo se comprueba:**
- Las tres funciones en `servicios.ts` pasaron la validación del editor del taller (GET paginado conserva `count`, `next`, `previous` y `results`; GET detalle usa el ID recibido; POST envía `token` y `datos`, conserva `error.mensaje` y propaga errores HTTP y de red).
- `npm --prefix apps/web run build` (`next build`) compiló sin errores de TypeScript y generó todas las rutas.
- En `cd apps/web && npm run dev`: `/catalogo` carga los 18 héroes paginados desde `v2 /heroes?pagina=...`, `/heroes/1` muestra el expediente de `Voltaria`, `/heroes/9999` muestra `not-found.tsx`, y `/formacion/1` permite probar `crearEquipo` (401 sin token válido; 201 con token válido mostrando id, coste y potencia).

**Decisión propia:** se mantuvieron las tres funciones en `apps/web/lib/servicios.ts` de forma compacta usando `API_NEXO` centralizado y una función auxiliar `leerError` que soporta tanto `{ error: { mensaje } }` como mensajes planos, evitando duplicar lógica de manejo HTTP en cada servicio. Commit `8810385` (PR `#16`, merge `9c07a9a`).

---

## Módulo 5 · REST API

**Requisito:** implementar los doce métodos REST para equipos y asignaciones (`listar`, `obtener`, `crear`, `reemplazar`, `actualizar`, `eliminar` usando `GET`, `POST`, `PUT`, `PATCH` y `DELETE`), enviando `Authorization: Bearer <token>` y `Content-Type: application/json`, devolviendo `undefined` en respuestas `204` sin leer JSON, manejando errores `400`, `401`, `403`, `404`, `409` y de red, y conectándolos a listas, formularios y botones que vuelven a consultar tras cada escritura.

**Dónde:**
- `apps/web/lib/operaciones.ts` → los doce métodos (`listarEquipos`, `obtenerEquipo`, `crearEquipo`, `reemplazarEquipo`, `actualizarEquipo`, `eliminarEquipo`, `listarAsignaciones`, `obtenerAsignacion`, `crearAsignacion`, `reemplazarAsignacion`, `actualizarAsignacion`, `eliminarAsignacion`), `peticion` y `leerError`.
- `apps/web/app/equipos/page.tsx` → página cliente que integra los doce métodos en listas, formularios de creación y botones de consulta, edición (`PATCH`), reemplazo (`PUT`) y eliminación (`DELETE`), con `formatearError` para `400`, `401`, `403`, `404` y `409`.

**Cómo se comprueba:**
- Los doce métodos en `operaciones.ts` pasaron la validación del editor del taller (URL, verbo, token y cuerpo, datos reales sin constantes, `204` sin leer JSON y propagación de `400`, `401`, `403`, `404`, `409` y red).
- `npm --prefix apps/web run build` (`next build`) compiló sin errores de TypeScript.
- En `/equipos` con `npm run dev` (usando sesión o token temporal): se pueden crear, listar, consultar por ID, renombrar (`PATCH`), reemplazar (`PUT`) y eliminar (`DELETE`) equipos y asignaciones; tras cada escritura se vuelve a consultar `GET /equipos` y `GET /asignaciones`; intentar borrar un equipo asignado muestra el error `409`.

**Decisión propia:** después de cada escritura (`POST`, `PUT`, `PATCH`, `DELETE`) se vuelve a consultar `listarEquipos` y `listarAsignaciones` en paralelo con `Promise.all` en lugar de mutar solo la lista local, porque el servidor recalcula `coste`, `potencia` y `roles` y así la UI siempre refleja el estado confirmado por la API. Commit `4758cbd` (PR `#17`, merge `883382b`).

---

## Módulo 5 · Autenticación y autorización

**Requisito:** implementar `registrarUsuario(datos)` (`POST /auth/registro`), `iniciarSesion(datos)` (`POST /auth/login`), `obtenerUsuarioActual(token)` (`GET /auth/me`) y `cerrarSesion(token)` (`POST /auth/logout` devolviendo `undefined` sin leer JSON de `204`), conservar el token únicamente en memoria con `Context`, conectar registro, login y botón **Salir** con carga, errores y reintento ante fallo de red, y limpiar la sesión automáticamente ante un `401`.

**Dónde:**
- `apps/web/lib/auth.ts` → `Credenciales`, `registrarUsuario`, `iniciarSesion`, `obtenerUsuarioActual` y `cerrarSesion` usando `API_NEXO` y `leerError`.
- `apps/web/context/sesion.tsx` → `SesionProveedor` y `useSesion()` mantienen el token únicamente en memoria (`useState`, sin `localStorage` ni cookies).
- `apps/web/app/ingresar/page.tsx` → formulario de login y registro con etiquetas `Alias` y `Clave`, estado `Ingresando…`, validación con `obtenerUsuarioActual(token)`, `guardarSesion` y redirección a `/`.
- `apps/web/components/Cabecera.tsx` → muestra `usuario (rol)`, habilita el enlace `Coordinación` solo si `rol === "coordinador"`, y conecta el botón **Salir** a `cerrarSesion(sesion.token)` con error y botón **Reintentar** ante fallo de red.
- `apps/web/app/equipos/page.tsx` y `apps/web/components/PanelEquipo.tsx` → consumen `sesion.token` automáticamente y llaman a `limpiarSesion()` ante cualquier respuesta `401`.

**Cómo se comprueba:**
- Las cuatro funciones en `auth.ts` pasaron la validación del editor del taller (registro y login envían credenciales, `me` y `logout` envían `Bearer`, `204` sin JSON y rechazo HTTP/red).
- `npm --prefix apps/web run build` (`next build`) compiló sin errores de TypeScript (`exit code 0`).
- En la app (`cd apps/web && npm run dev`): registrar o iniciar sesión en `/ingresar` muestra el alias en la cabecera y carga automáticamente `/equipos`; pulsar **Salir** revoca el token (`204`) y limpia la sesión; si se activa *Offline* al pulsar **Salir**, muestra error con botón **Reintentar**; un token revocado o inválido recibe `401` y limpia la sesión.

**Decisión propia:** al iniciar sesión o registrarse se confirma el usuario con `obtenerUsuarioActual(sesion.token)` antes de guardar en Context y se mantiene el token exclusivamente en memoria (sin `localStorage` ni cookies) para reducir exposición a XSS; si `cerrarSesion` falla por red no se borra la sesión local hasta que el usuario reintente, mientras que un `401` sí limpia la sesión inmediatamente. Commit `11ce9cb` (PR `#18`, merge `dfbe2e6`).

---

## Módulo 5 · Formularios complejos

**Requisito:** definir `equipoSchema` con Zod (`nombre` recortado de 3 a 60 caracteres; `integrantes` como array de 2 a 4 enteros positivos únicos) y `leerFormulario(form)` usando `FormData` y `equipoSchema.safeParse`, y conectarlo con React Hook Form y `zodResolver` usando campos dinámicos, errores junto a cada campo y manejo de errores del servidor sin enviar datos si `success` es `false`.

**Dónde:**
- `apps/web/lib/formularioEquipo.ts` → `equipoSchema`, `leerFormulario(form: FormData)` y `equipoFormSchema` (esquema para `useFieldArray` con `zodResolver`).
- `apps/web/components/PanelEquipo.tsx` → formulario con `useForm`, `zodResolver(equipoFormSchema)` y `useFieldArray` (campos dinámicos de integrantes con botones **Añadir integrante** y **Quitar**), mensajes de error junto a cada campo (`role="alert"`), validación final con `leerFormulario(formData)` antes de llamar a `crearEquipo` y manejo de errores del servidor (`400`, `401`, `409`).

**Cómo se comprueba:**
- `equipoSchema` y `leerFormulario` pasaron la validación del editor del taller (recorta `nombre`, convierte IDs de `FormData`, rechaza límites e IDs repetidos y entrega el resultado discriminado de Zod).
- `npm --prefix apps/web run build` (`next build`) compila sin errores de TypeScript.
- En `/formacion/1` con `npm run dev`: enviar un nombre corto (< 3 caracteres), un ID inválido o dos integrantes repetidos muestra los errores junto a cada campo sin disparar petición HTTP; con datos válidos y sesión activa crea el equipo en la API (`POST /equipos`) o muestra el error devuelto por el servidor.

**Decisión propia:** `useFieldArray` de React Hook Form requiere objetos en cada fila para asignar `key` estables, así que se separó `equipoFormSchema` (para el resolver del formulario) y al enviar se construye `FormData` y paso los datos por `leerFormulario(formData)` (que aplica `equipoSchema` y devuelve `integrantes: number[]`), garantizando que solo se envíe `data` a la API cuando `success` es `true`. Commit `7924e46` (PR `#19`, merge `c173d4b`).

---

## Módulo 5 · APIs type-safe

**Requisito:** implementar `esEquipo(valor)` (validando en runtime `id` y `usuarioId` enteros positivos, `nombre` string, `integrantes` array de enteros positivos, `coste` y `potencia` números finitos no negativos y `roles` array de strings) e `interpretarEquipo(valor)` devolviendo `{ ok: true, equipo }` o `{ ok: false, error: "Respuesta inválida" }` sin usar `as` sobre datos inválidos; aplicarlo sobre el JSON de `crearEquipo` antes de renderizar y distinguir fallos de formato, HTTP y red.

**Dónde:**
- `apps/web/lib/respuestaEquipo.ts` → `Equipo`, `esEquipo(valor: unknown): valor is Equipo`, `interpretarEquipo(valor: unknown)` y `clasificarErrorApi(e: unknown)` (`"http"` | `"formato"` | `"red"`).
- `apps/web/lib/servicios.ts` → `crearEquipo` valida el JSON recibido con `interpretarEquipo(cuerpo)` y lanza `Error("Respuesta inválida")` sin `status` si el formato no cumple el contrato.
- `apps/web/lib/operaciones.ts` → `listarEquipos`, `obtenerEquipo`, `crearEquipo`, `reemplazarEquipo` y `actualizarEquipo` validan cada equipo con `interpretarEquipo`.
- `apps/web/components/PanelEquipo.tsx` → valida el resultado con `interpretarEquipo` antes de renderizarlo y muestra mensajes diferenciados con `clasificarErrorApi` (error de formato, error HTTP con `status` o error de red).

**Cómo se comprueba:**
- `esEquipo` e `interpretarEquipo` pasaron la validación del editor del taller (valida campos y números finitos, rechaza `null`, campos ausentes y tipos alterados como `id="83"`, y conserva el equipo en el resultado discriminado).
- `npm run typecheck`, `npx --prefix apps/web tsc --noEmit` y `npm --prefix apps/web run build` pasan sin errores de tipos.
- En `/formacion/1` con `npm run dev`: con sesión activa y datos válidos muestra el equipo validado; sin sesión muestra `Error HTTP 401: ...`; en modo *Offline* muestra `Error de red: ...`; si una respuesta no cumple `esEquipo`, muestra `Error de formato: la API devolvió una respuesta inválida`.

**Decisión propia:** se implemento `esEquipo` como *type guard* puro con comprobaciones `in`, `Number.isInteger` y `Number.isFinite` (sin usar `as` ni `any`) y se agregó `clasificarErrorApi` como unión discriminada (`"http"` | `"formato"` | `"red"`) para separar claramente errores de contrato de errores HTTP o de red tanto en `servicios.ts` como en `operaciones.ts`. Commit `d40e113` (PR `#20`, merge `9e5cfe7`).

---

## Módulo 5 · GraphQL

**Requisito:** implementar `consultarMision(id)` (`query Mision($id: Int!)` devolviendo `nombre`, `lugar { nombre }` y `heroes { id nombre rol }`) y `asignarEquipo(token, input)` (`mutation Asignar($input: AsignarInput!)` autenticada con `Bearer token` devolviendo `id`, `equipoId` y `misionId`) contra `POST /graphql`, rechazando `errors` incluso con HTTP `200`, y conectarlas al detalle de misión y al botón **Asignar** actualizando la lista y permitiendo reintentar ante errores, sin implementar esquemas ni resolvers.

**Dónde:**
- `apps/web/lib/consultas.ts` → `consultarMision(id)`, `asignarEquipo(token, input)` y `ejecutarGraphQL` usando `API_NEXO` de `apps/web/lib/config.ts` (leído desde `NEXT_PUBLIC_NEXO_API` en `.env.local`).
- `apps/web/components/DetalleMisionGraphQL.tsx` y `apps/web/app/formacion/[id]/page.tsx` → muestran nombre de la misión, lugar y héroes sugeridos por rol con carga, error GraphQL y botón **Reintentar**.
- `apps/web/components/PanelEquipo.tsx` → conecta el botón **Asignar** a `asignarEquipo(token, { equipoId, misionId })`, recarga `listarAsignaciones(token)` al terminar y muestra errores GraphQL con botón **Reintentar**.

**Cómo se comprueba:**
- `consultarMision` y `asignarEquipo` pasaron la validación del editor del taller (consulta válida contra esquema de prueba, variables y autorización de mutación, y rechazo de HTTP 200 con `errors`).
- `npx --prefix apps/web tsc --noEmit` y `npm --prefix apps/web run build` compilan sin errores.
- En `/formacion/1` (o `/formacion/2`) con `npm run dev`: carga el nombre de la misión, lugar y héroes desde `/api/nexo/v2/graphql`; tras guardar un equipo con sesión activa, pulsar **Asignar** ejecuta la mutación GraphQL, confirma la asignación y actualiza el total de asignaciones; si el equipo no cumple requisitos o ya está asignado, muestra el error de GraphQL con **Reintentar**.

**Decisión propia:** se centralizó la URL en `API_NEXO` (`apps/web/lib/config.ts`, leída de `.env.local`) y se encapsuló el envío en `ejecutarGraphQL` para inspeccionar `cuerpo.errors` incluso cuando HTTP responde `200`, conservando `extensions.status` cuando el servidor lo incluye. Commit `6f77fa2` (PR `#21`, merge `8dd3ff7`).

---

## Módulo 4 · Reactividad y signals

**Requisito:** implementar `crearPresupuesto(limite)` con `signal<number[]>([])`, `computed` para `disponible`, `añadir(coste)` y `retirar(indice)` sin mutar e independientes entre instancias; crear el laboratorio aislado `labs/signals` con `@preact/signals-core` y `@preact/signals-react` (`useSignals`), derivando presupuesto y potencia sin `useEffect`, y compararlo con el enfoque de React Context + reducer.

**Dónde:**
- `labs/signals/src/presupuesto.ts` → `crearPresupuesto(limite)` devuelve `{ costes, disponible, añadir, retirar }`.
- `labs/signals/src/App.tsx` → usa `useSignals()` (`@preact/signals-react/runtime`), `crearPresupuesto(100)`, `computed` para `potenciaTotal`, controles de **Reclutar** / **Retirar** y contadores de renderizado (`ResumenSignals` vs `PanelSinSuscripcion`).

**Cómo se comprueba:**
- `crearPresupuesto` pasó la validación del editor del taller (saldo derivado tras añadir y retirar, notificación de cambios sin mutar arrays y dos presupuestos independientes).
- `npm --prefix labs/signals run build` compila TypeScript y Vite sin errores.
- En `cd labs/signals && npm run dev`: al reclutar héroes el saldo `disponible.value` baja y `potenciaTotal.value` sube al instante sin ningún `useEffect`; al pulsar **Retirar** ambos se recalculan; `ResumenSignals` mide sus actualizaciones mientras `PanelSinSuscripcion` no lee signals.

**Decisión propia:** comparando ambos enfoques, **Signals** conviene en vistas con actualizaciones muy frecuentes y cálculos derivados granulares (como presupuesto y potencia en tiempo real) porque evita sincronizaciones con `useEffect` y actualiza solo a los lectores suscritos; **React Context + `useReducer`** (usado en `apps/web`) conviene para estado global de sesión y equipo compartido con Server/Client Components de Next.js porque encaja de forma nativa con el ciclo de vida de React y no añade una segunda librería de estado. Commit `b1575db` (PR `#22`, merge `7f703f3`).

---

## Módulo 6 · WebAssembly

**Requisito:** escribir el módulo WAT en `wasm/potencia.wat` que exporte `media(f64, f64, f64) -> f64` devolviendo `(fuerza + inteligencia + velocidad) / 3` sin redondear, compilarlo a `labs/vite/public/potencia.wasm` con `wat2wasm`, cargarlo con `WebAssembly.instantiateStreaming` con fallback a JavaScript, redondear solo después de sumar las medias, demostrar paridad WASM vs JS y medir incluyendo carga y transferencia.

**Dónde:**
- `wasm/potencia.wat` → módulo WAT con `local.get`, `f64.add`, `f64.const 3` y `f64.div` exportando `media`.
- `labs/vite/public/potencia.wasm` → binario compilado con `npx wat2wasm wasm/potencia.wat -o labs/vite/public/potencia.wasm` (57 bytes).
- `labs/vite/src/potenciaWasm.ts` → `mediaJS`, `calcularPotenciaEquipo` (redondea con `Math.round` solo después de sumar) y `cargarMotorPotencia` (`WebAssembly.instantiateStreaming` con fallback a `arrayBuffer` y fallback automático a `mediaJS` ante fallo HTTP/red, midiendo `tiempoCargaMs` con `performance.now()`).
- `labs/vite/src/App.tsx` → `VistaFormacion` carga `/potencia.wasm`, muestra el motor activo (`wasm` o `js-fallback`), el tiempo de carga en `ms`, y botones **Probar fallo WASM** y **Recargar WASM**.
- `tests/potenciaWasm.test.ts` → 3 pruebas de Vitest verificando paridad exacta WASM vs JS (`media(60, 61, 61)`, `0`, decimales), paridad con `resumirEquipo` y activación del fallback JS cuando `fetch` falla.

**Cómo se comprueba:**
- El módulo WAT pasó la validación del editor del taller (compila y exporta `media`, enteros/cero/decimales y sin redondeo prematuro).
- `npm test` (`vitest run`) pasa las pruebas de paridad y fallback en `tests/potenciaWasm.test.ts`.
- `npm run typecheck`, `npm run lint`, `npm run format:check` y `npm run build` pasan sin errores.
- En `npm run dev` (laboratorio Vite): la formación muestra `motor: wasm` con su tiempo de carga en `ms`; pulsar **Probar fallo WASM** cambia a `motor: js-fallback` manteniendo el mismo resultado de potencia; pulsar **Recargar WASM** restaura el motor WASM.

**Decisión propia:** aunque `potencia.wasm` pesa solo 57 bytes, al medir incluyendo descarga (`fetch`) e instanciación (`instantiateStreaming`), para sumar 4 héroes JavaScript puro (`mediaJS`) es más rápido y simple porque evita la latencia inicial de red/instanciación y el cruce JS↔WASM; WASM conviene cuando el cálculo CPU-intensivo amortiza ese coste inicial. El fallback automático garantiza que la app siga funcionando si falla la carga del binario. Commit `ed960f4` (PR `#23`, merge `7d01ffd`).

---

## Módulo 6 · Performance web

**Requisito:** implementar `crearCacheCatalogo(cargar)` con deduplicación de peticiones en vuelo, reutilización de resultados exitosos, `invalidar()` sin que peticiones antiguas sobrescriban la caché nueva y reintento tras errores; usarla únicamente para el catálogo público con un botón **Actualizar** que invalide, añadir pruebas unitarias y documentar métricas de laboratorio (Lighthouse: LCP, CLS, TBT/INP) y limitaciones frente a datos de campo.

**Dónde:**
- `apps/web/lib/cacheCatalogo.ts` → `crearCacheCatalogo<T>(cargar)` (con contador de versión `version` para evitar condiciones de carrera), `cargarTodosLosHeroes()` y `cacheCatalogoPublico`.
- `apps/web/components/FiltrosCatalogo.tsx` → usa `cacheCatalogoPublico` en lecturas cliente (p. ej. `/formacion/[id]`), incluye el botón **Actualizar** que ejecuta `invalidar()` + `obtener()` y mide `ultimaCargaMs` con `performance.now()`.
- `apps/web/app/formacion/[id]/page.tsx` → reutiliza `<FiltrosCatalogo />` respaldado por `cacheCatalogoPublico` (sin duplicar peticiones al navegar entre misiones).
- `tests/cacheCatalogo.test.ts` → 4 pruebas de Vitest validando deduplicación simultánea, reutilización, invalidación, reintento tras error y protección contra respuestas pendientes obsoletas.

**Cómo se comprueba:**
- `crearCacheCatalogo` pasó la validación del editor del taller (dos lecturas simultáneas hacen una carga, invalidación fuerza recarga, error permite reintentar y pendiente antigua no pisa la nueva).
- `npm test` (`vitest run`) → **19 de 19 pruebas en verde** (incluyendo las 4 de `tests/cacheCatalogo.test.ts`).
- `npm run lint`, `npm run format:check`, `npx --prefix apps/web tsc --noEmit` y `npm --prefix apps/web run build` pasan sin errores.
- En DevTools → Network navegando entre `/formacion/1` y `/formacion/2`: la primera visita descarga las 3 páginas de `/heroes?pagina=1..3`; la segunda lectura desde caché toma ~0 ms con **0 peticiones HTTP nuevas**; pulsar **Actualizar** invalida y vuelve a consultar la API.
- Nota de laboratorio vs campo: las mediciones locales de Lighthouse (ejecutar 3 corridas sobre `npm run build && npm start` en ventana incógnito) reportan métricas de laboratorio (LCP, CLS, TBT como aproximación a INP) pero no sustituyen datos reales de usuarios (CrUX / RUM).

**Decisión propia:** la caché en memoria se limita estrictamente al catálogo público (`cacheCatalogoPublico`) y nunca se usa para `/equipos` ni `/asignaciones` (datos privados por sesión), evitando fugas entre usuarios. Se usó un contador `version` en lugar de comparar referencias de promesas para descartar de forma determinista cualquier respuesta tardía tras `invalidar()`. Commit `3e2f1d3` (PR `#24`, merge `c80eab1`).

---

## Módulo 6 · Desarrollo asistido por IA

**Requisito:** analizar y rechazar la propuesta de IA `valor.map(Number).filter(Boolean)`, implementar `normalizarIds(valor)` (devuelve `[]` si no es array, conserva solo enteros positivos únicos en orden sin mutar la entrada), usarla para validar una selección importada sin ocultar errores del formulario, y registrar en `docs/ia.md` tres usos concretos de IA (prompt, fragmento recibido, revisión humana y prueba) incluyendo al menos una sugerencia rechazada con motivo y sin credenciales ni datos personales.

**Dónde:**
- `packages/dominio/normalizarIds.ts` → `normalizarIds(valor: unknown): number[]`.
- `apps/web/app/equipos/page.tsx` → sección **Importar selección (JSON)** que aplica `normalizarIds` sobre una selección importada sin alterar la validación de errores del formulario de equipos.
- `tests/normalizarIds.test.ts` → 3 pruebas unitarias en Vitest (`[2, "2", 0, -3, 1.5, true, 2, 9] -> [2, 9]`, no-arrays, `NaN`/`Infinity`, orden y `Object.freeze`).
- `docs/ia.md` → registro de 3 usos puntuales de IA con prompt, fragmento, revisión-, prueba y sugerencias rechazadas con su motivo.

**Cómo se comprueba:**
- `normalizarIds` pasó la validación del editor del taller (no convierte strings ni booleanos, descarta cero/negativos/decimales/`NaN` y elimina duplicados sin mutar).
- `npm test` (`vitest run`) → **6 archivos, 22 de 22 pruebas en verde** (incluyendo `tests/normalizarIds.test.ts`).
- `npm run lint`, `npm run format:check`, `npm run typecheck` y `npx --prefix apps/web tsc --noEmit` pasan sin errores.
- En `/equipos` con `npm run dev`: pulsar **Normalizar selección** con `[2, "2", 0, -3, 1.5, true, 2, 9]` devuelve exactamente `[2, 9]`.

**Decisión propia:** se rechazó `valor.map(Number).filter(Boolean)` porque aceptaba strings (`"2"`), booleanos (`true`), negativos (`-3`), decimales (`1.5`), duplicados y lanzaba `TypeError` si no llegaba un array. Además `normalizarIds` se restringió únicamente a limpiar selecciones importadas en `/equipos` para no silenciar errores de entrada del usuario en los formularios. Commit `00b8185` (PR `#25`, merge `74307bb`).

---

## Módulo 6 · CI/CD y DevOps

**Requisito:** configurar un workflow de GitHub Actions en `.github/workflows/ci.yml` disparado en `push` y `pull_request` con el job `verificar` en `ubuntu-latest`, `actions/checkout` y `actions/setup-node` (Node 22+) con versión explícita, ejecutando en pasos `run` separados y sin ignorar errores `npm ci`, `npm run lint`, `npm run typecheck`, `npm test -- --run` y `npm run build`; incluir además `apps/web` y `labs/signals`, conservar una ejecución roja (fallo bloqueando antes de `build`) y una verde en GitHub, y vincular el despliegue a los checks.

**Dónde:**
- `.github/workflows/ci.yml` → workflow `Calidad` con tres jobs en paralelo sobre `ubuntu-latest` y Node 22:
  - `verificar` (raíz / `labs/vite` + `packages/dominio` + Vitest): `npm ci`, `npm run lint`, `npm run typecheck`, `npm test -- --run`, `npm run build`.
  - `verificar-web` (`apps/web`): `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm run build`.
  - `verificar-signals` (`labs/signals`): `npm ci`, `npm run lint`, `npm run build` (`tsc -b && vite build`).

**Cómo se comprueba:**
- El YAML del job `verificar` pasó la validación estructural del editor del taller (eventos, job, checkout + Node 22 antes de instalar y 5 comandos en orden sin ignorar errores).
- Ejecución roja en GitHub Actions (fallo intencional detiene el job antes de `build`): `https://github.com/JacoMatisA/NEXO/actions/runs/48137846826`.
- Ejecución verde en GitHub Actions (los 3 jobs en verde): `https://github.com/JacoMatisA/NEXO/actions/runs/48140739780`.
- Protección de rama / despliegue dependiente de checks: configurada en GitHub (`Settings → Branches` / Ruleset exigiendo `verificar`, `verificar-web` y `verificar-signals`) y en el proveedor de despliegue (Paso 28).

**Decisión propia:** se separaron los tres proyectos del repositorio en jobs paralelos (`verificar`, `verificar-web`, `verificar-signals`) usando `npm ci` con caché por `package-lock.json` y sin `continue-on-error`. Así cada subproyecto mantiene su lockfile y toolchain aislados (Vite 8 raíz, Next.js 16.5 en `apps/web`, Preact Signals + Oxlint en `labs/signals`), cualquier fallo detiene el job antes del build y GitHub expone checks independientes para bloquear merges y despliegues. Base previa: merge `74307bb` (PR `#25`).

---

## Módulo 6 · Despliegue en producción

**Requisito:** implementar `comprobarPublicacion(frontend, api)` en `scripts/comprobarPublicacion.ts` (normalizando barras finales, consultando `GET {frontend}/catalogo` y `GET {api}/salud` desde Node, usando `null` si falla por red sin abortar la otra petición y devolviendo `lista: true` solo si ambas responden `200`); publicar `apps/web` en Vercel con HTTPS y `NEXT_PUBLIC_NEXO_API`, comprobar rutas directas, login y CRUD en sesión nueva, y documentar URL HTTPS, commit y ensayo de rollback en `docs/despliegue.md`.

**Dónde:**
- `scripts/comprobarPublicacion.ts` → `comprobarPublicacion(frontend, api)` y entrada CLI para ejecutarlo con Node (`node scripts/comprobarPublicacion.ts <frontend> <api>`).
- `tests/comprobarPublicacion.test.ts` → 3 pruebas unitarias en Vitest (normalización de barras + 200/200, 200/503 y fallo de red con `null` conservando la otra respuesta).
- `docs/despliegue.md` → registro de URL HTTPS en Vercel, `Root Directory`, variable `NEXT_PUBLIC_NEXO_API`, prueba de humo, verificación manual y procedimiento/ensayo de rollback.

**Cómo se comprueba:**
- `comprobarPublicacion` pasó la validación del editor del taller (barras normalizadas, `200/200 -> lista: true`, `404`/error de red -> `lista: false` conservando la otra respuesta).
- `npm test`, `npm run lint`, `npm run format:check` y `npm run typecheck` pasan en verde.
- Publicación real en Vercel: `https://nexo-silk-theta.vercel.app` → prueba de humo `node scripts/comprobarPublicacion.ts` devolvió `{ "lista": true, "frontend": 200, "api": 200 }`.
- En sesión nueva (incógnito): rutas directas (`/catalogo`, `/heroes/1`, `/info`), login en `/ingresar` y CRUD en `/equipos` verificados; procedimiento y ensayo de rollback documentados en `docs/despliegue.md`.

**Decisión propia:** se ejecutó la prueba de humo desde Node.js con `Promise.all` y `try/catch` independiente por petición para evitar bloqueos CORS del navegador y asegurar que un fallo de red en un servicio nunca oculte el estado del otro. El frontend se despliega aislado en Vercel apuntando a la API docente por variable de entorno (`NEXT_PUBLIC_NEXO_API`), sin credenciales ni backend propio. Commit `083c09f` (PR `#27`, merge `97ca746`).

---

## Módulo 6 · Profesionalización frontend

**Requisito:** implementar `revisarEntrega(evidencias)` en `packages/dominio/revisarEntrega.ts` (verifica los pasos 1–29, ignora fuera de rango, marca duplicados o campos vacíos como pendientes, devuelve `faltantes` ordenados y `lista: true` solo si no falta ninguno); completar `docs/evidencias.md` con las 29 rutas, símbolos y pruebas reales, entregar `README.md` ejecutable, licencia de recursos, registro de incidencias, feedback/mejora del README y guion de defensa de 5 minutos.

**Dónde:**
- `packages/dominio/revisarEntrega.ts` → `Evidencia`, `revisarEntrega(evidencias)`.
- `tests/revisarEntrega.test.ts` → 4 pruebas en Vitest (29 completas, paso 19 ausente, duplicados/vacíos/fuera de rango ordenados y validación del índice real de los 29 pasos de NEXO).
- `README.md` → guía ejecutable desde cero (`apps/web`, raíz y `labs/signals`), comandos de verificación, decisiones técnicas y licencia de recursos.
- `docs/profesionalizacion.md` → registro de incidencias reales y plantilla de feedback/mejora del README (el guion de 5 minutos se mantiene en archivo local ignorado por Git).

**Cómo se comprueba:**
- `revisarEntrega` pasó la validación del editor del taller (pasos ausentes, campos vacíos, duplicados, orden de `faltantes` y 29 completas → `lista: true`).
- `npm test`, `npm run lint`, `npm run format:check`, `npm run typecheck` y `npm run build` pasan en verde (incluyendo la prueba que ejecuta `revisarEntrega` sobre el índice de 29 pasos de NEXO).
- Prueba de ejecución desde cero de `README.md`, registro de feedback/mejora y ensayo de 5 minutos documentados en `docs/profesionalizacion.md`.

**Decisión propia:** se agrupó cada evidencia en un `Map<number, Evidencia[]>` para detectar duplicados en `O(n)` sin perder el orden natural `1..29` al filtrar `faltantes`, y se añadió una prueba automatizada en `tests/revisarEntrega.test.ts` que valida el índice de los 29 pasos reales del repositorio en cada ejecución de CI. Base previa: merge `97ca746` (PR `#27`).
