# Evidencias de NEXO

Cada tema necesita implementación y prueba. Este archivo no es una calificación.

## Módulo 3 · Gestores de paquetes

Archivo y símbolo: package-lock.json y package.json
Prueba o captura: Al ejecutan npm run dev corre sin problemas y ejecuta la base del catalogo del proyecto
Qué aprendí: inicialización local del proyecto con npm run dev y creacion de los archivos necesarios para su estructura con npm install
Pendiente: nada pendiente de este modulo

## Módulo 4 · Primer proyecto React y Vite

Archivo y símbolo: labs/vite/src/TarjetaHeroe.tsx (TarjetaHeroe) y labs/vite/src/App.tsx (App, estado seleccionado)
Prueba o captura:Al ejecutar el proyecto con Vite se renderizan las tarjetas del catálogo, al hacer clic en "Reclutar" se muestra el nombre del héroe seleccionado, al editar el título se actualiza con HMR y al ejecutar npm run build se generó correctamente la carpeta dist/ sin errores.
Qué aprendí: Creación y uso de componentes reutilizables con props y manejo de useState
Pendiente: nada pendiente para este modulo

## Módulo 3 · TypeScript profundizado

Archivo y símbolo: tsconfig.json (strict: true), packages/dominio/estado.ts (EstadoCarga, esObjeto), packages/dominio/esquemas.ts (esquemaHeroe, esquemaCatalogo, validarCatalogo), labs/vite/src/fixtureInvalido.ts (catalogoInvalido) y labs/vite/src/App.tsx (App, probarFixtureInvalido)
Prueba o captura:Se reemplazaron los estados separados por EstadoCarga<Heroe[]>. Al pulsar "Probar fixture inválido", validarCatalogo rechazó el catálogo y la UI mostró el mensaje de error; al pulsar "Reintentar" cargó de nuevo el catálogo válido.
 npm run typecheck y npm run build pasaron sin errores
Qué aprendí:Uso de uniones discriminadas y genéricos (EstadoCarga) para evitar estados inconsistentes, type guards (esObjeto) con unknown en lugar de any, validación en tiempo de ejecución con Zod.
Pendiente: nada pendiente para este modulo

## Módulo 3 · Funciones flecha y anónimas

Archivo y símbolo:packages/dominio/filtrar.ts (filtrarHeroes) y labs/vite/src/App.tsx (App, estado busqueda, visibles)
Prueba o captura: Las pruebas de filtrarHeroes funcionaron en el editor.
 Al integrarlo en App.tsx con un input conectado a useState, escribir "bruma" muestra solo a Bruma y borrar el texto muestra todo el catálogo.
  npm run typecheck y npm run build pasaron sin errores.
Qué aprendí: uso de funciones flecha con metodos como .filter() y manejadores de eventos onChange, manteniendo texto normalizado con .toLocaleLowerCase() y .trim().
Pendiente: nada pendiente para este modulo

## Módulo 3 · Recorrer arrays y objetos

Archivo y símbolo: packages/dominio/resumir.ts (resumirEquipo) y labs/vite/src/App.tsx (App, resumen)
Prueba o captura: Las pruebas de resumirEquipo pasaron.
 En la interfaz de App.tsx se muestran los créditos y la potencia de los tres primeros héroes y npm run typecheck y npm run build pasaron sin errores.
Qué aprendí: Uso de .reduce() para acumular totales, .map() y Set para obtener roles únicos sin duplicados, y .slice() para tomar subconjuntos sin mutar el array original.
Pendiente: nada pendiente para este modulo

## Módulo 3 · Spread y rest

Archivo y símbolo:packages/dominio/reclutar.ts (reclutar, sumarCreditos) y labs/vite/src/App.tsx (App, estado equipo, onReclutar)
Prueba o captura: Las pruebas de reclutar y sumarCreditos pasaron en la plataforma.
 En App.tsx el contador del encabezado sube hasta 4 al reclutar distintos héroes y pulsar dos veces el mismo héroe no lo duplica.
  npm run typecheck y npm run build pasaron sin errores.
Qué aprendí: uso del spread operator para hacer copias de un array y rest para recibir una cantidad variable de argumentos.
Pendiente: nada pendiente para este modulo 

## Módulo 3 · JavaScript moderno

Archivo y símbolo: packages/dominio/etiqueta.ts (etiquetaMision), labs/vite/src/detalleMision.ts (obtenerDetalleMision) y labs/vite/src/App.tsx (App, etiqueta, abrirDetalleMision)
Prueba o captura: Las pruebas de etiquetaMision pasaron.
 En App.tsx se muestra "Apagón en el puerto · Presupuesto: 0 créditos" y al pulsar "Ver detalle de misión" se carga el módulo dinámicamente.
  npm run typecheck y npm run build pasaron sin errores.
Qué aprendí: Separación en módulos ES, destructuring seguro sobre mision ?? {}, diferencia entre nullish coalescing (??) y || para conservar valores falsy válido, optional chaining (?.) e import dinámico para dividir código y cargarlo bajo demanda.
Pendiente: nada pendiente para este modulo 

## Módulo 3 · Funciones síncronas y asíncronas

Archivo y símbolo: packages/dominio/cargar.ts (cargarJSON) y labs/vite/src/App.tsx (App, useEffect)
Prueba o captura:Las pruebas de cargarJSON pasaron.
 En App.tsx el catálogo carga normalmente usando cargarJSON, una URL inexistente muestra el estado de error y la limpieza del efecto cancela peticiones en curso con controller.
abort().
 npm run typecheck y npm run build pasaron sin errores.
Qué aprendí: Uso de async/await con fetch, validación explícita de response.ok, cancelación de peticiones en vuelo con AbortController/AbortSignal y separación de la lógica de carga asíncrona.
Pendiente: nada pendiente para este modulo

## Módulo 4 · Hooks desde cero

Archivo y símbolo: labs/vite/src/useCatalogo.ts (useCatalogo), labs/vite/src/EquipoContext.tsx (equipoReducer, EquipoProvider, useEquipo) y labs/vite/src/App.tsx (App, Central, VistaCatalogo)
Prueba o captura: Se sustituyó la carga directa de App.tsx por useCatalogo con estados cargando/error y botón de reintento.
 Al desmontar VistaCatalogo con Slow 3G en DevTools Network la petición a /catalogo aparece como (canceled).
  El reclutamiento y limpieza del equipo funcionan mediante equipoReducer con useReducer y Context.
   npm run typecheck y npm run build pasaron sin errores.
Qué aprendí: Creación de custom hooks y limpieza de efectos con AbortController al desmontar componentes.
Pendiente: nada pendiente para este modulo

## Módulo 5 · Gestión de estado global

Archivo y símbolo:packages/dominio/equipoReducer.ts (equipoReducer, Accion), labs/vite/src/EquipoContext.tsx (EquipoProvider, useEquipo) y labs/vite/src/App.tsx (VistaCatalogo, VistaFormacion, Central)
Prueba o captura: Las pruebas de equipoReducer pasaron, añade y retira IDs sin mutación, rechaza duplicados y el quinto ID, y vacía el equipo.
 En la interfaz, reclutar desde el catálogo y retirar/vaciar desde la formación se refleja al instante en ambas vistas y en el encabezado; recargar el catálogo conserva la consistencia porque Context solo guarda IDs.
  npm run typecheck y npm run build pasaron sin errores.
Qué aprendí: Separación entre estado remoto (useCatalogo) y estado global compartido en Context + useReducer guardando solo IDs y derivando los integrantes para evitar duplicar datos del servidor.
Pendiente: nada pendiente para este modulo

## Módulo 5 · Formatos de intercambio

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Componentes UI modernos

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Tooling y flujo de desarrollo

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 3 · Testing frontend

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Meta-frameworks

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Arquitecturas de rendering

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · Servicios web

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · REST API

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · Autenticación y autorización

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · Formularios complejos

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · APIs type-safe

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 5 · GraphQL

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 4 · Reactividad y signals

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · WebAssembly

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · Performance web

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · Desarrollo asistido por IA

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · CI/CD y DevOps

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · Despliegue en producción

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:

## Módulo 6 · Profesionalización frontend

Archivo y símbolo:
Prueba o captura:
Qué aprendí:
Pendiente:
