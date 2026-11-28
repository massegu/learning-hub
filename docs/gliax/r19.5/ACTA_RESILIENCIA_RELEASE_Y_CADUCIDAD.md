# GLIAX R19.5 — Hito de resiliencia técnica (28 de noviembre de 2026)

Estado de activación: **OFF / NO DESPLEGAR**. Entorno modificado: **Supabase GLIAX_staging_qa**, exclusivamente. Frontend: rama aislada.

## Cambios realizados
1. Creada y verificada la función `public.r195_release(profile,request)` en Staging. Si la reserva no se mostró, elimina solo `gliax:r195:reserved`. Si ya quedó confirmada como `gliax:r195`, devuelve `confirmed` sin borrar nada. La segunda liberación es idempotente (`absent`).
2. Las funciones R19.5 comprueban titularidad de perfil y JWT. `anon` no puede ejecutarlas. `authenticated` sigue sin INSERT directo en `content_seen`.
3. Adaptador de navegador: `releaseUnpresented` libera reservas al desmontar estímulos que nunca fueron visibles, pero no libera un evento ya almacenado en el outbox de confirmación. Si la identidad cambió, no simula otra cuenta.
4. Si cambia el perfil, área o petición mientras termina la selección asíncrona, el frontend descarta el resultado obsoleto y solicita una liberación segura.
5. Se añadieron tests unitarios del nuevo comportamiento a `tests/gliax-r195-antirepetition.test.js`.
6. Copia de definición de la función en `docs/gliax/r19.5/STAGING_R195_RELEASE_IMPLEMENTADO_REFERENCE.sql`, solo como registro de recuperación, **no ejecutarla directamente**.

## Verificaciones ejecutadas
- SQL transaccional, dos cuentas de prueba: reserva → liberación → nueva reserva del mismo caso; repetición de liberación; confirmación y liberación inocua; bloqueo de acceso de otra cuenta. **PASS**, con ROLLBACK.
- SQL transaccional: cinco franjas de edad × niveles 1/2/3 (familia CP), referencias R19.3 obtenidas de catálogo privado: **15/15 PASS**, con ROLLBACK. La primera aproximación de test fue rechazada por RLS al tratar de leer el esquema privado como usuario autenticado; se corrigió el ensayo sin conceder privilegios.
- SQL transaccional: caducidad forzada de reserva, reasignación del caso, bloqueo de confirmación tardía en conflicto y recuperación si la nueva reserva se libera: **PASS**, con ROLLBACK.
- Node sobre el respaldo local anterior: **11/11 PASS**. Chromium con interfaz y RPC simulados: **2/2 PASS**. **Estos tests locales no ejecutan el último commit remoto; no equivalen a CI ni navegador real de GLIAX.**
- Staging tras pruebas: **558 referencias**; **0 exposiciones R19.5**, **0 usuarios ficticios persistentes**.
- Permisos verificados: RPC `r195_reserve`, `r195_confirm`, `r195_release` ejecutables solo para `authenticated`, no `anon`. Functions `SECURITY DEFINER` siguen siendo hallazgo de revisión y deben pasar auditoría de seguridad antes de lanzar.

## Riesgo residual: offline más de 10 minutos
Una reserva no mostrada caduca a los 10 minutos. Si el primer dispositivo **sí la mostró pero se quedó sin red** y otro dispositivo recibió el mismo caso después de la caducidad, la confirmación tardía se bloqueará (no se pierde el registro pendiente local). No se debe borrar el outbox o silenciar el error: requiere reconciliación explícita de conflicto / interfaz y un protocolo de resolución validado. **Gate abierto**. No promover la función mientras exista esta situación sin resolución.

## Próximas verificaciones antes de activar
- Construir un test repetible del último commit remoto que ejecute `npm test` con Node 22 y pruebas de navegador real de la app (actualmente solo se han corrido mocks locales del paquete previo).
- Revisar registro de exposiciones, expiración y corrección de errores de conectividad en dos pestañas reales del sitio Staging.
- Completar validación editorial del banco de ≥15 casos cognitivos por cada celda activa.
- Revisar el manejo de errores de `SECURITY DEFINER`, posible manipulación de metadatos de candidato y carrera de identidad/cambio de perfil.
- Verificar Cloudflare Pages preview, CSP y URLs activas antes de habilitar ningún flag.

**Respaldos a conservar:** `backup/gliax-r194-pre-r195-20261128` y la rama `integration/gliax-r195-concurrency-20261128`. Sin merges en `main` ni `desarrollo`.
