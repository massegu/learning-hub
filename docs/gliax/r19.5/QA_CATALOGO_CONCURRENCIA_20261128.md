# GLIAX R19.5 — Verificación de catálogo privado y concurrencia (28-11-2026)

Estado de entrega: **NO ACTIVAR** `r195AntiRepetition` todavía.

## Validación de catálogo en GLIAX_staging_qa
- Se incorporó `private.r195_reference_catalog` con 58 referencias técnicas de R19.2 (CP 15, EC 15, IN 16 incluida IN-06 complete-data, AR 12).
- La tabla está en esquema privado, con RLS habilitada y sin SELECT a `anon` ni `authenticated`.
- `public.r195_reserve` consulta catálogo privado por `case_id`, familia, franja, nivel y `content_version`, y no reserva IDs ajenos.
- No significa aprobación psicopedagógica ni incluye el banco R19.3 completo. Mantener el flag OFF hasta ampliar el manifiesto con casos revisados.

## Pruebas SQL
1. Caso sintético no registrado `CP195-INJECTED`: `coverage_exhausted`, sin reserva.
2. Caso `CP01` de 6–7 años, nivel 1, versión `r19.2-r1`: reserva y confirmación correctas.
3. Reintento del mismo caso en el mismo perfil tras confirmación: rechazado.
4. Dos profesionales diferentes: `CP01` reservado independientemente para cada perfil.
5. Dos conexiones separadas en simultáneo para el mismo perfil y único candidato elegible: una obtiene `CP01`, otra `coverage_exhausted`; no hay doble reserva.
6. Final de prueba: limpieza explícita y consulta posterior con cero usuarios, perfiles o reservas sintéticos restantes.

**Interpretación:** el mutex en servidor se comporta como se esperaba para el único caso autorizado de esa celda. La prueba no acredita todavía distribución entre dos casos distintos de una misma celda porque ese slot R19.2 solo contiene uno; requiere expandir el catálogo.

## QA de cliente
- 11/11 pruebas Node aisladas del adaptador local: passed.
- 2/2 escenarios Chromium con frontend/backend simulados: presentación y recuperación tras desconexión, passed.
- Las pruebas simuladas **no sustituyen** un E2E real de GLIAX Staging con Auth+Edge+UI.

## Elementos pendientes antes de activación
- Catalogar, versionar y revisar el banco R19.3/R19.5 y evitar que el servidor limite la variedad a los 58 R19.2.
- Asegurar cancelación/liberación explícita de reservas no presentadas, conservación de exposición ya visible y reconciliación al caducar.
- Validar autorizaciones, control de concurrencia, perfiles y dos pestañas en una prueba end-to-end con el frontend alojado o una réplica local completa.
- Revisar observaciones de seguridad a `SECURITY DEFINER` por exposición como RPC (revisión específica pese a verificaciones de pertenencia y `search_path` limitado).
- Mantener `main`, `desarrollo`, producción y el respaldo `backup/gliax-r194-pre-r195-20261128` intactos.

**Una reserva nunca afecta a otro perfil**, incluso de un profesional distinto. No confundir la caducidad de la reserva (10 minutos) con la duración permitida para resolver un ejercicio.
