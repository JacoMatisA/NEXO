# Despliegue en producción · NEXO (`apps/web`)

## Datos de la publicación
- **Plataforma:** Vercel (solo frontend; la API docente es externa, no se despliega backend ni base de datos).
- **Root Directory en Vercel:** `apps/web`
- **Variable de entorno configurada:** `NEXT_PUBLIC_NEXO_API=https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2`
- **URL HTTPS publicada:** `[pegar URL https://...vercel.app tras publicar]`
- **Commit desplegado:** `[pegar hash corto del commit publicado]`

## Prueba de humo (Node.js)
Comando ejecutado desde la raíz del repositorio (evita restricciones de CORS del navegador):

```bash
node scripts/comprobarPublicacion.ts https://TU-APP.vercel.app https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2
```

Resultado esperado:
```json
{
  "lista": true,
  "frontend": 200,
  "api": 200
}
```

Resultado obtenido:
- `[pegar salida real tras publicar]`

## Verificación manual en sesión nueva (ventana incógnito)
- [ ] Ruta directa `/catalogo` carga héroes reales desde la API v2 (y recarga F5 sin 404).
- [ ] Ruta directa `/heroes/1` carga el detalle del héroe al recargar directamente.
- [ ] Ruta directa `/info` carga correctamente.
- [ ] Inicio de sesión en `/ingresar` funciona contra la API docente (token solo en memoria, sin `localStorage` ni cookies).
- [ ] CRUD en `/equipos` (crear, listar, actualizar/eliminar) persiste mediante la API v2.

## Procedimiento y ensayo de rollback (volver a una versión anterior)
1. Abrir el proyecto en **Vercel → Deployments**.
2. Identificar un deployment anterior estable (estado **Ready**).
3. Hacer clic en el menú `...` del deployment anterior y seleccionar **Instant Rollback** (o **Promote to Production**).
4. Confirmar el rollback y volver a ejecutar la prueba de humo (`node scripts/comprobarPublicacion.ts ...`) y recargar `/catalogo`.

**Registro del ensayo de rollback:**
- Deployment anterior probado: `[pegar ID o hash del deployment anterior]`
- Resultado tras rollback: `[confirmar que la URL pública volvió a responder 200 y luego restaurar la versión actual]`
