# GLIAX R19.5 — Regresión frontend y flujo profesional (28-11-2026)

**Resultado auditado:** regresión del ADAPTADOR superada en pruebas aisladas; **E2E completo del sitio Staging NO ACREDITADO**. Mantener `r195AntiRepetition` en OFF. No fusionar a `main` ni `desarrollo` ni habilitar en producción.

## Trabajo persistido en la rama
- `.github/workflows/r195-qa.yml`: ejecución aislada para el commit de esta rama. Sin secretos, pagos, migraciones, base de datos real, ni comandos de despliegue. Incluye `npm test`, tests Python, navegadores históricos, autenticación e interfaz RGPD y un nuevo navegador R19.5.
- `tests/browser-gliax-r195-integration.py`: usa HTML, JS, banco y DOM de la rama **tal como están**; sustituye Auth/RPC por dobles de prueba. Verifica selección y renderización de la práctica, dos pestañas del mismo perfil, diferentes perfiles, nivel 2 seleccionado por profesional y recuperación de evento visible después de desconexión y recarga.
- `js/gliax-r195-antirepetition.js` + planificador `js/gliax-r194-scheduler.js`: no se han modificado por esta tarea. Ambas fuentes se verificaron contra el GitHub actual, SHA de blob: adaptador `d0682648c344d4c939c4a97a3f029e479d28dd47`; planificador `e48dcf66f94ad31e072a7ddd7027eea17c1b31b7`.

## Evidencia ejecutada en este turno
1. JavaScript **7/7 PASS** en entorno aislado, evaluando los dos archivos exactos descargados de la rama: guard de Staging, dos selecciones no duplicadas, historial vacío antes de mostrar, liberación y reutilización de caso no mostrado, confirmación visible, outbox sin red y conciliación con UUID original, lectura de incidencias desde historial del servidor.
2. Chromium local **2/2 PASS** en el paquete anterior (fuente local previa, NO último commit): exposición al mostrarse y conciliación después de corte de red.
3. Node local **11/11 PASS** en el paquete anterior (NO último commit).
4. Supabase Staging metadatos de solo lectura: 558 referencias, 0 exposiciones R19.5, 3 RPC de reservas, RLS de perfil e historial activa, INSERT directo al historial denegado y lectura directa del catálogo privado denegada.
5. GitHub: rama de integración ahead del backup R19.4, sin modificarse `main`/`desarrollo`; respaldo R19.4 sin alteraciones.

## Qué NO está verificado (no declarar PASS)
- `npm test`, suites de Python y las suites Chromium completas **del commit remoto más reciente**: workflow preparado, pero en esta sesión no fue posible recuperar un resultado verificable de GitHub Actions. Que el archivo exista no acredita una ejecución.
- Sitio **https://gliax-staging.pages.dev**: inaccesible por navegador HTTP(S) desde este entorno; no se ha realizado login real ni pruebas con Auth/Edge en el sitio alojado.
- Dos ventanas con profesional autenticado real y cuenta QA, cinco edades × tres niveles en la interfaz alojada, borrado desde el sitio, desconexión de la red de verdad, compatibilidad Cloudflare preview y accesibilidad completa.
- Auditoría final de `SECURITY DEFINER` y cobertura editorial ≥15 casos por familia/franja/nivel.

## Protocolo para completar la validación del sitio Staging
**Nunca usar perfiles reales de menores.** Usar una cuenta profesional ficticia de QA y varios alumnos sintéticos, sin modificar producción.

1. Abrir la URL de Staging y comprobar banner QA, Supabase proyecto `wejcfaralctolzxjbcil` y flag OFF; después de registrar captura/rollback, habilitar el flag únicamente en un preview aislado autorizado.
2. Verificar inicio/cierre de sesión, acceso y permisos, edad de alumno y niveles 1/2/3 exclusivamente elegidos por el profesional.
3. Seleccionar familia CP del alumno A en dos pestañas: dos `requestId` diferentes, ejercicio distinto, ninguna exposición antes de renderizar, una confirmación tras mostrar.
4. Cambiar al alumno B: mismo caso permitido, historial independiente. Cambiar de perfil durante la petición: no montar ni registrar estímulo del alumno anterior.
5. Cortar red después de seleccionar y antes de confirmar: un UUID en outbox. Recuperar conexión, recargar la página y comprobar confirmación original, una sola fila de historial y outbox limpio.
6. Simular caducidad >10 minutos en QA con datos ficticios; si hay solapamiento, ambos registros y `collisionKind` en historial sin pérdida de datos.
7. Exportación, eliminación de perfiles QA y verificación de 0 datos ficticios persistentes; accesibilidad teclado/pantalla móvil; monitorizar errores de consola/red.
8. Registrar SHA preciso del preview, hashes de assets, versiones de Edge, resultado, capturas y fecha; **promoción solo tras revisión explícita**.

## Riesgo conocido
Cloudflare Pages puede generar un preview automáticamente con cada push a la rama; no afirmar que no se ha generado si no se ha consultado Cloudflare. Ningún push de este hito cambió `main` ni `desarrollo`.

**Siguiente decisión:** ejecutar o inspeccionar el workflow en GitHub Actions y, en un navegador con acceso autenticado al Staging, seguir el protocolo anterior. Hasta entonces: entrega de regresión técnicamente preparada, NO liberación funcional aprobada.
