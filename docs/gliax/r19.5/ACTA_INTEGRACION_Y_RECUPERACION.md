# GLIAX R19.5 — Acta de integración aislada y preservación (28-11-2026)

**Estado:** preparado y versionado en GitHub; flag `r195AntiRepetition` **APAGADO**. NO desplegar a producción, NO fusionar a `desarrollo`/`main`.

## Puntos recuperables

- Repositorio: `massegu/learning-hub`.
- Rama base conservada: `feat/gliax-r194-rule-discovery-20261127`.
- Respaldo INMUTABLE de referencia: `backup/gliax-r194-pre-r195-20261128`, commit inicial `7702578810747ca65b118d3841a2f4d763b0e47d`. Nunca forzar esta rama.
- Rama exclusivamente R19.5: `integration/gliax-r195-concurrency-20261128`; comprobar SHA actual antes de cualquier intervención.
- Componentes versionados: `js/gliax-r195-antirepetition.js`, conexiones a `index.html`, `js/app.js` y `js/gliax-r192-practice.js`, `tests/gliax-r195-antirepetition.test.js`.
- Funciones SQL aplicadas **solo** en `GLIAX_staging_qa`: `public.r195_reserve` y `public.r195_confirm`. Definiciones capturadas directamente de PostgreSQL en `STAGING_R195_RPC_IMPLEMENTADO_REFERENCE.sql` (referencia, NO ejecutar como migración).

## Garantías implementadas

1. **Reserva atómica por perfil:** PostgreSQL serializa reservas con advisory lock transaccional por perfil; se elige el primer caso disponible. Dos reservas activas no reciben el mismo `caseId`, si comparten el mismo perfil.
2. **Confirmación solamente tras mostrar:** la reserva vive como `content_seen.domain='gliax:r195:reserved'`, no como ejercicio visto. `r195_confirm` la convierte a `gliax:r195` al confirmar. Reintento del mismo UUID es idempotente. Reservas caducan a los 10 minutos y no cuentan como exposiciones.
3. **Outbox de navegador:** cuando el estímulo está montado y visible se guarda antes de enviar la confirmación, en `localStorage` segregado por usuario y perfil. Si falla la red, una nueva selección intenta reconciliar primero los UUID pendientes; si no puede, se bloquea, nunca se repite silenciosamente.
4. **Dificultad:** familia, franja y nivel vienen de la elección profesional; el RPC los comprueba.
5. **Privacidad:** RLS, comprobación explícita de titularidad en RPC, integración con exportación de historial y borrado en cascada. El cliente autenticado ya no tiene INSERT directo sobre `content_seen`.

## Evidencia comprobada

- Consultas transaccionales con dos identidades sintéticas en Staging: reserva primera/segunda con distinto caso, reintento de UUID, confirmación idempotente, exportación y rechazo de acceso de otra cuenta. Se ejecutó `ROLLBACK`.
- Pruebas JavaScript locales: 11/11 superadas, incluido `Promise.all` sobre backend simulado y reconexión del outbox.
- Chromium local con HTML y RPC simulados: presentación visible y recuperación de confirmación tras un fallo de red superadas. **No son pruebas end-to-end del frontend alojado ni de un backend real en paralelo.**
- Auditoría posterior a los cambios: sin filas reales R19.5 ni usuarios sintéticos persistentes tras la limpieza.

## Puertas de aceptación pendientes — NO activar

- [ ] Carrera real con dos conexiones autenticadas independientes a Staging simultáneas (hasta ahora la concurrencia SQL queda respaldada por el bloqueo y las pruebas transaccionales secuenciales; el navegador usa RPC simulados).
- [ ] QA de navegador completo de la aplicación real: selección, dos pestañas, descarga/desconexión, accesibilidad, reconexión, cambio de perfil, niveles, Memoria, Lectura y Social Lab; comparar también frontend/Edge y las 5 edades.
- [ ] Validación editorial en servidor: **actualmente el RPC acepta `p_candidates` enviados desde el cliente**. Comprobar contra catálogo aprobado en servidor antes de activar la función; la RLS protege al usuario, pero no verifica la legitimidad cognitiva de los identificadores de caso.
- [ ] Política de limpieza y conciliación para reservas expiradas que quedan exportables; protocolo para eventos visibles que expiran mientras el usuario no tiene red.
- [ ] Auditoría de nuevas advertencias Security Advisor: las dos funciones `SECURITY DEFINER` aparecen como ejecutables por `authenticated` (diseño intencional con control de propiedad y `search_path` limitado; revisar antes de lanzamiento).
- [ ] Comprobación de configuración real Cloudflare Pages: un push a rama puede disparar preview incluso sin GitHub Actions. No se ha habilitado el flag ni realizado despliegue Edge.
- [ ] Pruebas de paquete completo (`npm test`, Playwright de aplicación real) en checkout/reproductor que tenga toda la rama y dependencias.

## Recuperación

La rama de respaldo conserva el punto exacto R19.4, independiente de la integración. Evitar `force push` y evitar recrear trabajos a mano. Si el código R19.5 falla, revertir sus commits en la rama de integración, dejando el backup intacto. Los cambios del esquema Staging se revisan y revierten por separado, sin borrar datos: **nunca hacer `DROP` de historial o procedimientos sobre producción**.

**Promoción a `desarrollo`/ `main`: BLOQUEADA**, hasta pruebas completas y revisión del catálogo de confianza.
