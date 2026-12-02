# GLIAX R19.5 — Reconciliación editorial Codex / GitHub
Corte: 2026-12-02. **Alcance: documentación verificada; no hay integración editorial remota acreditada.**

## Fuentes
- Respaldo aportado: `GLIAX_R195_CIERRE_EDITORIAL_Y_RESPALDO_LOCAL_2026-12-02(1).zip`, 8.220.468 bytes, SHA-256 `573137fda6e5a61f564fa4deb954cec4082cbaabf4a52cc813c30744479f17ca`; ZIP externo 116 entradas, integridad ZIP correcta. 109 ZIP internos comprobados según revisión del paquete.
- `CIERRE/TRASPASO_EDITORIAL_GLIAX_R195_2026-12-02.md`, `CIERRE/INVENTARIO_1800_CODEX_ORIGINAL.csv`, contratos A/B y C previos, RC R4 y SU R3 presentes en fuentes canónicas.
- Código remoto consultado de `massegu/learning-hub`, rama `integration/gliax-r195-concurrency-20261128`, y rama frontend `feat/gliax-v2-panel-profesional-20261202`.
- Respaldo GitHub privado: `massegu/gliax-private-backups` y su manifiesto de integridad remoto en `editorial/r19.5/2026-12-02/MANIFIESTO_VERIFICACION_Y_ESTADO_BACKUP.md`. **Ese manifiesto NO es el ZIP binario.**

## Estado reconciliado, sin equiparar informe de Codex con push
| Objeto | Evidencia documental de Codex/ZIP | Evidencia remota comprobada | Dictamen |
|---|---|---|---|
| 1.800 candidatos, 8 familias, 5 edades, 3 niveles | `INVENTARIO_1800_CODEX_ORIGINAL.csv`, 1.800 filas, IDs familia+caso únicos | No localizados en rama remota editorial | Inventario LOCAL, no catálogo productivo |
| Estados editoriales | 1.438 `bloqueado-editorial`; 362 `candidato`; aprobación individual no acreditada | Ningún cambio aprobado en remoto demostrado | Todos OFF |
| Implementación Codex | `integration/gliax-r195-editorial-20261202`, SHA declarado `a433afbb2cf2692fcec1d7fcdce1407d12eee10b` | `fetch_commit`: GitHub 422 “No commit found”; `search_branches`: cero resultados | **Local/reportada, NO publicada** |
| Ficheros editoriales | `docs/gliax/r19.5/editorial/inventario.csv`, `INTEGRACION.md` declarados por Codex | Fetch en `main`, `desarrollo`, rama integración y rama V2: NOT_FOUND | No asumir integración |
| RC | R4 es la versión editorial más reciente del ZIP; importador Codex informó R3 | No existe reconciliación remota comprobada de R4 | **R4 prevalece documentalmente**; inventario 1.438/362 es de la foto R3 y debe regenerarse tras importar R4 |
| SU | R3 prevalece frente a R2 | No integrada en rama remota de referencia por esta revisión | Pendiente |
| 495 rúbricas IN/EC/RC/SU | 495 IDs únicos; 193 sin criterios, 30 EC sin modo, 15 IN 6–7 N3 condicionados | No hay contrato de scoring server-side acreditado | **495 NO autorizadas para calificación semántica automática** |
| Fases A–C | Dos documentos MD en `FUENTES_CANONICAS`, declarados “propuesta, no desplegada” | Implementación R19.5: `js/gliax-r195-antirepetition.js`, `r195_reserve/confirm/release` referenciadas en SQL de staging; no equivalencia 1:1 con propuestas | Prevalece código comprobado para comportamiento existente, docs para invariantes no implementadas |
| Frontend V2 | Desarrollo visual independiente | Rama `feat/gliax-v2-panel-profesional-20261202` a 22 commits de la base R19.5 en la consulta | No utilizarla como base de scoring ni fusionarla para resolver persistencia |

## Evidencia técnica actual verificable
1. `js/gliax-r195-antirepetition.js`: los métodos `choose()`, `markPresented()`, `releaseUnpresented()` y `flushPending()` utilizan reserva/confirmación en `content_seen` mediante RPC con perfil titular. Registro de exposición no es evaluación.
2. `docs/gliax/r19.5/STAGING_R195_RPC_IMPLEMENTADO_REFERENCE.sql`: reserva y confirmación de `r195` en registros `content_seen` y catálogo privado de referencia por ID/familia/edad/nivel/versión. Los descriptores de mecanismo/estructura/clúster en el SQL de referencia provienen en parte del candidato enviado por cliente: rectificación necesaria.
3. `js/api.js`: histórico `exercise_results` con outbox y UNIQUE (`profile_id`, `client_attempt_id`). Para los ejercicios existentes acepta `correct` y `points` calculados en navegador: no es válido como autoridad para los nuevos ejercicios protegidos.
4. `supabase/functions/request-learning-content/index.ts`: actualmente emite `items` genéricos, algunos con `answer`, `answers`, `a`, `why`: para el banco nuevo se requiere una proyección allowlist estricta sin alterar a ciegas ejercicios legados.
5. No se ha inspeccionado el estado de datos y grants en el Supabase alojado en esta revisión; los SQL archivados son **referencias**, no una lectura de estado live.

## Decisiones de reconciliación
- Un solo selector/antirrepetición: R19.5. Prohibido crear selector paralelo para las ocho familias.
- Una sola fuente de resultado final: `exercise_results` R19.3, con correlación fuerte de selección/exposición/intento/versiones.
- Para nuevos casos protegidos, solo servidor puede adjudicar calificación. Históricos y ejercicios legados sin cambio de semántica.
- `pending_review` no significa incorrecto y no suma a denominadores de precisión o progresión.
- Antes de importar contenido: publicar/buscar evidencia real del commit local de Codex, comprobar SHA, comparar por ID+hash contra RC R4/SU R3, recalcular inventario, y evitar escritores concurrentes.
- Sin pruebas negativas de RLS/propiedad, versiones, exposición, idempotencia, replay, privacidad y regresión no habilitar el flag.

## Pendientes que impiden llamar “reconciliación de código ejecutado” a este documento
- No hay checkout local Codex disponible en el conector.
- No se puede verificar el SHA reportado ni una rama editorial remota.
- No se ha hecho introspección live de Supabase ni deploy de prueba.
- El ZIP binario editorial sigue sin verificarse en el repositorio de backup; solo hay manifiesto remoto.

## Próxima acción acotada para Codex
Conservar su worktree local, reportar `git status --porcelain`, `git rev-parse HEAD`, `git branch -vv`, `git remote -v`, `git show --stat a433afbb...` y el diff frente a `integration/gliax-r195-concurrency-20261128`. No hacer push del código ni merge sin una revisión del diff contra RC R4/SU R3 y el contrato único.
