# GLIAX R19.5 — Ampliación del catálogo R19.3, QA y cobertura (28-11-2026)

**Alcance:** solo Staging. **El flag R19.5 permanece apagado** y las ramas `main`, `desarrollo` y `backup/gliax-r194-pre-r195-20261128` siguen fuera de esta integración.

## Fuente, reconstrucción y respaldo
- Manifiesto persistido y versionado: `docs/gliax/r19.5/MANIFIESTO_REFERENCIAS_R193.json`.
- El manifiesto registra 500 referencias únicas R19.3, con familia, edad, nivel, versión y ruta+SHA de las 7 fuentes JavaScript.
- `editorial_approval=false`: registro de *referencias técnicas*, no una aprobación clínica ni pedagógica.
- El inventario `docs/gliax/r19.3/INVENTARIO-EDITORIAL.json` incluye candidatos de superficie y métricas de variación; esas cantidades no equivalen a 15 casos cognitivos por celda.

## Operación en Supabase Staging
- Insertadas 500 referencias adicionales en `private.r195_reference_catalog`, sin editar las 58 R19.2.
- Total verificado después del COMMIT: **558 case_id únicos = 58 R19.2 + 500 R19.3**.
- RLS activa y sin privilegio SELECT directo para `authenticated` ni `anon`.
- Reversión de este lote, solo después de comprobar ausencia de exposiciones R19.3:
  `DELETE FROM private.r195_reference_catalog WHERE content_version LIKE 'r19.3%';`
  No ejecutar sin preflight de dependencias ni con R19.5 activado.
- Reconstrucción controlada: verificar que el catálogo contiene 58 R19.2; importar casos del manifiesto mediante `jsonb_to_recordset` bajo transacción; exigir total 558 y 500 R19.3; registrar SHA de fuentes.
- `public.r195_reserve` comprueba ID, familia, edad, nivel y versión contra el registro privado. No se han importado borradores R19.5 no revisados.

## Pruebas reales de concurrencia
- Se crearon dos cuentas y perfiles QA en Staging (no datos personales reales).
- Tres solicitudes simultáneas con el mismo conjunto de tres candidatos válidos de CP, 6–7 años, nivel 1:
  - Primer request, perfil A → `CP01`.
  - Segundo request, mismo perfil A → `CP193-B1-01` (sin repetición).
  - Tercer request, perfil B de otro profesional → `CP01` (reutilización legítima entre perfiles).
- Limpieza final verificada mediante consultas directas: 0 cuentas, 0 perfiles y 0 reservas QA restantes.
- Prueba anterior: cliente forja `CP195-INJECTED` no incluido en el catálogo → `coverage_exhausted`, sin reserva.
- Son pruebas reales de PostgreSQL, no una prueba completa del navegador de GLIAX.

## Cobertura y decisión de producto
- 120 posibles celdas (8 familias × 5 edades × 3 niveles).
- 114 celdas activas, 6 sin referencias registradas.
- **Las 114 celdas activas están por debajo del objetivo de 15**.
- Rango de referencias por celda activa: 1–8; media ~4,89.
- Por tanto **NO activar R19.5**, aunque el registro técnico y la exclusión de repeticiones ya funcionen. Se requiere banco editorial ampliado y control de agotamiento, aprobado por neuropsicopedagogía, especialmente las celdas de 1–2 casos.

## Riesgos y pendientes
- Las familias generativas R19.2 pueden crear IDs diferentes de las 58 referencias fijas; añadir al catálogo solo con inventario verificado, no a ciegas.
- El catálogo verifica metadatos de identificación, no el contenido del estímulo mostrado; queda pendiente la comprobación extremo a extremo con frontend/Edge real.
- Comprobar la política de caducidad de reservas y pérdida de conexión si el alumno permanece en un ejercicio más de 10 minutos.
- Ejecutar smoke/regresión en navegador real con login, dos pestañas, las cinco edades, los tres niveles, borrado y exportación, en un entorno autorizado y controlado.
- Avisos Security Advisor sobre los RPC `SECURITY DEFINER` requieren revisión adicional antes de producción.
- No publicar ni incorporar a `main` sin pasar las puertas anteriores.

## Preservación
- `backup/gliax-r194-pre-r195-20261128` conserva la base sin modificaciones R19.5.
- `integration/gliax-r195-concurrency-20261128` contiene adaptador, tests, manifiestos, documentación y snapshot de RPC.
- Nunca usar `force push` ni migrar datos reales de producción desde este paquete.
