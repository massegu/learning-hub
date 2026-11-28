# GLIAX R19.5 — Auditoría de QA y borrado del outbox (28-11-2026)

**Resultado:** Corrección RGPD y comprobaciones de JavaScript verificadas. **No se ha acreditado la ejecución del E2E completo del sitio Staging**. R19.5 permanece desactivado; no fusionar a `main` ni `desarrollo`.

## Defecto encontrado y corregido

La API `LearningAPI.deleteProfile` borraba el historial remoto y el outbox de resultados R19.3, pero no limpiaba la cola local `lh:r195-exposure:v1:<userId>:<profileId>:<requestId>`. Un evento pendiente podía quedar almacenado en el navegador después de eliminar el perfil del alumno.

**Corrección versionada:**
- `js/gliax-r195-antirepetition.js` expone `clearProfileData(userId,profileId)` con identidad UUID obligatoria.
- Limpia solo las entradas R19.5 correspondientes a la pareja cuenta/perfil. Respeta las otras cuentas y perfiles del mismo navegador y limpia también una clave heredada de incidencias.
- `js/api.js` llama a esa limpieza **solo después de que** `manage_learner_privacy('delete')` devuelva confirmación `deleted: true`, y después de limpiar el outbox previo de resultados.
- Se incorporaron dos pruebas unitarias a `tests/gliax-r195-antirepetition.test.js`.

## Evidencia ejecutada en este turno

- Evaluación aislada de **los archivos exactos recuperados de la rama de GitHub**, SHAs de blob:
  - Adaptador: `447ba4fc0c8bc6dc0fed842ec3e164a49a3dd613`.
  - API: `8a47872e74282b23e18c01ebbb04e5a08cd81f41`.
- **3 verificaciones superadas:** borra solo los dos registros de la pareja de prueba, deja intactos los otros dos perfiles/cuentas; rechaza UUID inválidos; integra la limpieza tras la respuesta de borrado confirmado del servidor.
- La integración se revisó en `js/app.js`: el flujo real del botón `#deleteProfileBtn` llama a `API.deleteProfile(target)`; los cambios de perfil reinician el selector.
- Las pruebas previas SQL de exportación y borrado RGPD eran transaccionales y superaron la comprobación; no se han vuelto a ejecutar después de este cambio exclusivo de frontend.
- No se ha certificado aún `npm test` ni Playwright del último commit remoto; el workflow `.github/workflows/r195-qa.yml` está versionado y su resultado sigue pendiente de acceso/verificación.

## Pruebas que deben constar en cierre de Staging
1. Login profesional con cuenta QA, borrado de perfil con un outbox R19.5 pendiente y verificación de que no quedan datos de ese perfil en navegador/servidor.
2. Borrado fallido: mantener el outbox para reintento; otros perfiles siempre intactos.
3. Dos pestañas con sesión activa, cambio de alumno durante selección asíncrona, recuperación tras recarga.
4. Red desconectada y posterior reconexión, idempotencia, colisiones y flags `lateConfirmation`.
5. Cinco edades, tres niveles, exportación completa, accesibilidad y errores de consola/red.

## Preservación
- Código actualizado **solo** en `integration/gliax-r195-concurrency-20261128`.
- Punto restaurable: `backup/gliax-r194-pre-r195-20261128`.
- Ningún cambio a `main`, `desarrollo`, `Learning_Hub` Supabase producción, ni activación del flag.

**Limitación importante:** el ensayo de HTML/JS y Auth/RPC simulados en Chromium está versionado en `tests/browser-gliax-r195-integration.py`; no se ha podido observar su ejecución remota en GitHub Actions ni navegar autenticadamente por Cloudflare Staging desde esta sesión.
