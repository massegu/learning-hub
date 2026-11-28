# GLIAX R19.5 — Reconciliación de confirmaciones tardías (28-11-2026)

**Estado:** trabajo en `integration/gliax-r195-concurrency-20261128`, respaldado contra `backup/gliax-r194-pre-r195-20261128`; R19.5 sigue **desactivado**. Supabase modificado **únicamente** en `GLIAX_staging_qa`.

## Cambio de comportamiento
- Antes, una confirmación recibida tras los 10 minutos podía chocar con otra reserva activa de ese mismo perfil y caso; el RPC la rechazaba y el outbox local quedaba bloqueado.
- Ahora, `public.r195_confirm` guarda cada presentación confirmada mediante su propio `requestId`, incluso tras caducidad; mantiene la idempotencia por solicitud y registra `lateConfirmation`, `confirmedAt` y `collisionKind` en el historial del perfil.
- `collisionKind` puede ser `overlapping_reservation` o `already_confirmed`. El sistema conserva ambas exposiciones si ambas llegaron a mostrarse, en lugar de suprimir evidencias de un posible duplicado.
- La siguiente reserva seguirá rechazando el caso previamente visto en ese perfil. El profesional sigue decidiendo edad y nivel.
- La cola local pendiente se vacía tras confirmación real del servidor; no existe una segunda copia permanente de las incidencias en `localStorage`. Los conflictos se consultan mediante `collisionHistory` sobre el historial servidor, sujeto a RLS y borrado RGPD.

## Evidencia PostgreSQL (transacciones revertidas)
- Caducidad simulada + reserva en un segundo dispositivo + confirmación tardía: se conservan **dos exposiciones** del mismo caso, con banderas distintas y sin borrar una ni crear duplicados por reintento.
- Una petición posterior no vuelve a reservar el caso confirmado.
- El segundo profesional puede acceder al mismo caso en un perfil propio; no puede confirmar las reservas del primero.
- Exportación RGPD incluye las dos exposiciones y los metadatos de conflicto.
- Borrado RGPD elimina ambas exposiciones; tras ROLLBACK no permanece ningún dato sintético.

## Respaldo y trazabilidad
- Función actual `r195_confirm` capturada de Staging en `STAGING_R195_RPC_IMPLEMENTADO_REFERENCE.sql` (archivo descriptivo, no ejecutar como migración).
- `js/gliax-r195-antirepetition.js` y `tests/gliax-r195-antirepetition.test.js` actualizados.
- Sin cambios a `main`, `desarrollo`, `Learning_Hub` producción.
- El catálogo privado sigue en 558 referencias (58 R19.2 + 500 R19.3).

## Límites aún abiertos
- **No asegura exclusividad perfecta sin conexión**: después de que venza una reserva, otro dispositivo puede mostrar el mismo caso. Quedan dos exposiciones explícitas, no una repetición invisible.
- Pruebas JavaScript del último commit remoto en entorno Node y E2E Chromium con la app real todavía pendientes; las 11 pruebas locales anteriores pertenecen al paquete previo, no a este último commit.
- `collisionHistory` ofrece el histórico, pero hay que decidir el momento adecuado de avisar al profesional en UI (sin alarmas innecesarias) y comprobar el flujo de borrado y cambio de perfil.
- Auditoría de las RPC `SECURITY DEFINER` y restricciones de entrada pendiente.
- Banco editorial mínimo de 15 casos por familia × edad × nivel sigue en paralelo y no debe darse por completado.

**Condición para activar:** revisión seguridad + QA funcional en navegador real + integración del banco editorial.
