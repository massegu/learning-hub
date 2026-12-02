# GLIAX R19.5 — Contrato único de corrección segura, selección, exposición y resultado
**Versión:** `gliax.r195.safe-grading.contract.v1` · **Fecha:** 2026-12-02
**Estado:** contrato de integración **cerrado a nivel de diseño** a partir de A–C y del código inspeccionado. **NO implica código implementado, migración autorizada, validación de rúbricas ni despliegue.**
**Base de referencia:** `integration/gliax-r195-concurrency-20261128`. **Rama documental:** `docs/gliax-r195-correccion-segura-contrato-unico-20261202`. El trabajo V2 de frontend y el worktree editorial local de Codex quedan fuera de esta rama.

## 0. Propósito y límites
Integrar las ocho familias (CP, CO, IN, EC, AR, PLAN, RC y SU), con 1.800 candidatos, dentro de la **única** arquitectura R19.5. Las 495 rúbricas IN/EC/RC/SU siguen sin aprobación para scoring semántico automático. No introducir una segunda selección, reserva, historial de exposición, resultado de rendimiento o ledger de puntuación.

**Invariantes protegidas:** identidad autenticada y titularidad de perfil; edad y nivel fijados por profesional; filtrado solo de contenido aprobado y versionado; reserva ≠ visualización; exposición ≠ resultado; no repetición silenciosa; respuestas inciertas ≠ errores; idempotencia; compatibilidad R19.3; borrado/exportación RGPD; cero claves privadas en navegador.

### Existente vs especificado
| Superficie | Implementación o evidencia comprobada | Contrato v1 |
|---|---|---|
| Selector | `js/gliax-r195-antirepetition.js` y `r195_reserve`, `r195_confirm`, `r195_release` en SQL de referencia | Se mantienen y se aseguran sus entradas; **no** segundo selector |
| Exposición | `public.content_seen` con dominios `gliax:r195:reserved` y `gliax:r195`; outbox de exposición | Mantener eventos/idempotencia; separar de grade |
| Historial | `exercise_results`, clave (`profile_id`,`client_attempt_id`) y outbox R19.3 | Única fila de resultado por intento; nuevos casos protegidos solo puntuables desde servidor |
| Entrega | `request-learning-content` devuelve `items` genéricos con soluciones en modalidades legadas | Proyección allowlist exclusiva para nuevos casos, sin romper legado |
| Catálogo | `private.r195_reference_catalog` tiene referencias técnicas, NO aprobaciones editoriales suficientes | Manifestar aprobación individual por caseId+SHA+contentVersion+gradingVersion |
| Fuentes | RC R4 y SU R3 en ZIP; trabajo Codex local SHA `a433afbb…` no remoto | Reconciliar importador e inventario antes de habilitar |

Los archivos SQL del repo son referencias de implementación, **no** prueba del esquema alojado actual. El estado live de grants, CHECK, RLS y migraciones se inspeccionará antes de cualquier intervención.

## 1. Identidad: evitar tres intentos paralelos
- **`selectionRequestId` = `requestId` de `r195_reserve`.** Es la identidad idempotente de selección/reserva (UUID). La denominación `selectionId` de los documentos A–C es un **alias semántico de ese mismo UUID** en el contrato público; NO crear una segunda selección.
- **`presentationId`:** identidad de confirmación de exposición ligada al mismo `requestId` y perfil; no representa ni crea nota. `r195_confirm` mantiene comportamiento idempotente.
- **`attemptToken`:** capacidad opaca, aleatoria, emitida **exclusivamente por servidor** y ligada a cuenta, perfil, `requestId`, `caseId`, versiones, modalidad, estado y vencimiento de respuesta. Puede prepararse en reserva, pero **nunca se hace puntuable hasta que el servidor verifique `presented`**. Nunca incorporar respuestas correctas, firma reversible con clave en navegador ni datos personales en el token. La elección concreta entre referencia opaca persistida y token firmado requiere inspección del esquema y política de revocación; no habilitar sin eso.
- **`client_attempt_id`:** UUID idempotente de entrega de respuesta y su resultado, reutilizando `js/api.js`. Un mismo `client_attempt_id` en el mismo perfil representa **exactamente un** intento, asociado a **un** `requestId`, `caseId` y SHA; un reintento con payload diferente se rechaza por conflicto, no se reevalúa ni duplica.
- **No reutilizar el UUID de reserva como UUID de respuesta** por conveniencia: son eventos distintos, con correlación explícita y restricciones verificadas. Una selección visible puede quedar sin respuesta; una respuesta nunca puede existir sin una selección visible de ese perfil.

## 2. Catálogo y permisos de elegibilidad
- Cada caseId debe pertenecer a una única combinación inmutable de `familyId`, `ageBand`, `level`, `contentVersion`, `gradingVersion`, `contentSha256`, `gradingSha256`, `resourceManifestSha256`, `mechanismId`, `structureId`, `semanticClusterId` y políticas de modalidad/ayuda.
- El catálogo privado del servidor valida los datos; no confiar en `mechanismId`, `structureId` o `semanticClusterId` procedentes del cliente. El SQL de referencia `r195_reserve` actualmente copia ciertos metadatos de `p_candidates`: **brecha a corregir**.
- `technical_reference` no equivale a `editorial_approved`; el selector solo permite casos con aprobación editorial individual por SHA y recursos presentables, sin flags de la familia a modo de atajo.
- Priorizar RC R4 sobre el importador Codex de RC R3 y SU R3 sobre SU R2. El inventario original de 1.800 (1.438 bloqueados, 362 candidatos) es foto pre-R4 y debe recalcularse. **0 casos aprobados individualmente acreditados**.
- Los 495 correctores semánticos R1 tienen `automatic_grading_enabled=false`. Corregir 193 criterios implícitos (EC 118, SU 75), 30 modos vacíos EC y los 15 IN early/N3 conforme a **fase única**. Los 135 recursos visuales SU siguen pendientes.
- El servidor protege también las selecciones ante cliente manipulado, sesiones simultáneas y cambios de perfil. El profesional decide nivel y la interfaz no lo aumenta por sí sola.

## 3. Proyección pública estricta (sin respuestas)
Solo para casos protegidos de R19.5, el servidor publica una **allowlist** de campos de presentación. Modelo lógico `PresentationV1`:
```json
{
  "schema": "gliax.r195.presentation.v1",
  "requestId": "<uuid>",
  "attemptToken": "<opaque>",
  "caseId": "RC195-E1-01",
  "familyId": "RC",
  "ageBand": "early",
  "level": 1,
  "contentVersion": "<immutable>",
  "presentationVersion": "1",
  "prompt": "<public text>",
  "stimuli": ["<public assets>"],
  "controls": ["<public options; IDs not solution indexes>"],
  "accessibility": {"instructions": "<public text>"}
}
```
No se publican `answerModel`, `a`, `answer`, `answers`, `why`, `rubric`, `correcto`, `partial`, `privateState`, claves, predicados ocultos, scores esperados, `evidenceStatus` ni etiquetas `verified/failed/unknown` que den pistas. **La lista es positiva**, incluso para estructuras anidadas; la ausencia de coincidencias de cadenas en un caso de muestra no sustituye pruebas de red/DOM/almacenamiento.
Se permite la entrega de ejercicios legados en su contrato histórico para no romper funcionalidades existentes; no se extiende su mecanismo inseguro a las ocho familias nuevas. No usar ocultación CSS como “seguridad”.

## 4. Reserva, visualización y caducidad
- Selección/reserva de R19.5 sigue siendo atómica, autenticada, aislada por perfil y con TTL de **10 minutos para reservas aún no visibles**.
- Prefetch, selección, cambio de área o descarga sin render visible NO generan `presented` ni exposición. Liberar reserva no mostrada mediante `r195_release`, o dejarla caducar si falla la red. Una vez visible, el outbox registra confirmación de exposición antes de esperas externas.
- Si `r195_confirm` no puede verificarse, no habilitar corrección ni registrar como visto a ciegas; el reintento es idempotente.
- **Vencimiento de una reserva NO invalida la respuesta de una exposición ya confirmada.** La ventana de respuesta debe tener TTL independiente, aprobado explícitamente, y documentar abandono/pausas; no usar la reserva de 10 minutos para rechazar ejercicios legítimamente mostrados.
- `coverage_exhausted` bloquea repetición silenciosa. Revisiones deliberadas requieren motivo y trazabilidad específica.

## 5. Evaluación: autoridad y estados
Contrato lógico `GradeAttemptV1`: solicitud autenticada `{requestId, attemptToken, client_attempt_id, response, clientRevision}`. El servidor obtiene `profileId`, `caseId`, `contentSha256` y `gradingSha256` de su registro autorizado, verifica JWT, cuenta, titularidad, selección, exposición, estado, versión, edad, nivel, no reutilización y tamaño/rate limits. **No aceptar `correct` o `points` del navegador** para casos protegidos.

Respuesta lógica idempotente:
```json
{
  "schema": "gliax.r195.grade-result.v1",
  "clientAttemptId": "<uuid>",
  "caseId": "RC195-E1-01",
  "assessmentStatus": "pending_review",
  "score": null,
  "scoringAuthority": "server",
  "contentVersion": "<immutable>",
  "gradingVersion": "<immutable>",
  "reviewRequired": true
}
```
Estados **mutuamente excluyentes**: `correct`, `incorrect`, `partial`, `pending_review`, `uninterpretable`. `pending_review` equivale a evaluación pendiente de evidencia/validador; `uninterpretable` representa respuesta no interpretable para la rúbrica, **no** incorrecta. `score=null` en ambos; excluirlos de precisión, rachas y subida/bajada de nivel. La puntuación por predicados validados (p.ej. RC) se separa de la justificación abierta: una parte estructurada evaluable no convierte un texto libre incierto en fallo.
El estado **operativo** de guardado (`pending_transport`, `confirmed_saved`, `uncertain_transport`, `retryable_error`) va separado de `assessmentStatus`. No confundir “pendiente de revisión humana” con “sin guardar”.
No usar un resultado abierto no validado para `recalcLevel`, `state.totalCorrect`, puntos ni feedback correctivo de error. Mostrar “Respuesta registrada; pendiente de revisión” sin revelar rúbrica.

## 6. Persistencia única e idempotencia
- `exercise_results` continúa siendo el **único ledger longitudinal de resultados**. La identidad (`profile_id`, `client_attempt_id`) conserva compatibilidad. Guardar la calificación **solo** desde una operación de servidor que valide el intento; restringir escritura directa de `correct`/`points` para este subtipo mediante RLS/constraints/grants/RPC compatibles (la medida exacta requiere auditoría live).
- Un registro privado auxiliar de token/versiones/estado de corrección se permite **solo** como metadata de autorización, sin segundo historial de notas; no introducir `graded_results` alternativo.
- Persistir procedencia inmutable de versiones y SHA. Si `exercise_results` no tiene columnas adecuadas, definir una extensión o detalle asociado en transacción única, posterior al análisis de privacidad/exportación/borrado. Ninguna recorrección silenciosa de históricos o sobrescritura de score.
- Reintentos: misma combinación (`profileId`,`clientAttemptId`,`requestId`,hash de respuesta) devuelve resultado previo. Hash incompatible => conflicto. Caída tras commit => consulta idempotente, no segunda evaluación. Concurrencia dos pestañas/profesionales => una sola evaluación/autorización para el intento.
- El outbox actual de navegador se reutiliza solo para **transporte recuperable**; el valor evaluativo siempre proviene del servidor. No guardar claves, modelos privados ni texto libre del menor en localStorage.

## 7. Privacidad, revisión humana y fronteras
- Mínimos de datos por intento. Preferir respuestas categóricas/predicados; el texto abierto del menor **no se persiste por defecto**. Si la revisión humana exige conservarlo, decidir finalidad, acceso por profesional titular, retención, cifrado, exportación/borrado, accesibilidad y minimización antes de activar.
- La revisión profesional no da permisos globales de administración ni modifica el resultado original sin versión de revisión, autor y momento. No publicar resúmenes ni documentos que revelen correctores internos al usuario final.
- No confiar en perfil aportado por cliente; verificar `auth.uid()` contra `learner_profiles.account_id` y políticas RLS; pruebas cross-account y cross-profile obligatorias. RGPD debe eliminar intentos, metadatos privados y outbox al borrar el perfil.
- `early/junior` son rutas pedagógicas dentro de `primary` en el esquema actual observado; no migrar CHECK a cinco etiquetas sin comparar datos y frontend efectivo.

## 8. Plan de compatibilidad / ejecución
**No se implementa en esta entrega documental.** En orden:
1. Inspección read-only de esquema alojado, grants, RLS, índices, funciones R19.5, versiones y retención; verificar ramas y el worktree de Codex sin sobrescribirlo.
2. Refuerzo de `r195_reserve` contra metadatos falsos mediante catálogo privado y elegibilidad `editorial_approved`.
3. Proyección allowlist protegida y `GradeAttemptV1` sin duplicar selección. Precisar esquema de identidad/TTL/token según tablas reales. Mantener el endpoint legado separado.
4. Adaptador de UI para nuevos casos; R19.3/outbox de resultados siguen leyendo una única fuente server-authoritative; bloqueo de scoring cliente de casos protegidos.
5. Tests sintéticos + revisión profesional de casos piloto; luego preparación de migración y rollback. Activación aislada solo con autorización puntual, nunca en `main` ni producción por defecto.

### Matriz de aceptación (SEC-01 a SEC-16)
| ID | Control mínimo y prueba negativa |
|---|---|
| SEC-01 | JSON de red, DOM, storage y source maps sin claves ni rúbricas privadas, incluidos objetos anidados |
| SEC-02 | Cuenta A no reserva, consulta, presenta, evalúa ni revisa perfil de B |
| SEC-03 | SHA/versiones incompatibles bloquean nota; nueva revisión exige nueva aprobación editorial |
| SEC-04 | Doble envío mismo UUID/response da un resultado; response cambiado => conflicto |
| SEC-05 | Replay expirado o finalizado no revela claves ni reevalúa |
| SEC-06 | Dos pestañas o sesiones no duplican reservas, exposiciones ni resultados |
| SEC-07 | Prefetch no marca visto; render confirmado sí; fallo al confirmar conserva evento pendiente |
| SEC-08 | Edad/nivel/manipulación de perfil se rechazan desde servidor |
| SEC-09 | RC predicados aceptan **todas** las soluciones válidas de R4, no solo el orden canónico |
| SEC-10 | EC “sin contradicción”, SU “desconocido” y “todo está bien” no se convierten en errores por defecto |
| SEC-11 | Texto libre incierto/ambiguo produce `pending_review`, sin puntos ni penalización |
| SEC-12 | Interacción por teclado/tacto/lector y modalidades early no filtran pistas |
| SEC-13 | Resultado R19.3 previo inmutable; reintentos no duplican ni alteran históricos |
| SEC-14 | Regresión de Memoria, Lectura, Social Lab y AR no afectada |
| SEC-15 | Banco 1.800 y scoring semántico de 495 OFF; tests por sí solos no activan contenido |
| SEC-16 | Exportación/borrado real con perfil sintético elimina historial, auxiliares y datos mínimos |

## 9. Decisiones cerradas frente a bloqueos
**Cerradas de diseño:** único selector R19.5; `requestId` como `selectionId`; exposición solo tras render visible; resultado por `client_attempt_id` único; corrección de nuevas familias en servidor; proyección allowlist; `pending_review` sin penalización; versiones inmutables; no aprobación masiva; compatibilidad y RBAC por perfil.

**Bloqueadas para implementar con migraciones:** representación física de tokens y versión inmutable; definición de TTL de respuesta después de exposición; columnas/tabla auxiliar mínima; método RLS para restringir grade sin afectar legado; política formal de retención de texto libre; estado live de catálogo/funciones/permisos; acceso al checkout local de Codex; pruebas editoriales individualizadas y recursos de escenas.
Estos bloqueos **no permiten calificar el proyecto como “listo para desplegar”**. Solo el contrato lógico queda cerrado; su implementación requiere verificación y aprobación posteriores.

## 10. Criterio de parada
Suspender implementación/promoción si se observa fuga de solución, doble selección, segundo historial, grade cliente en casos protegidos, conflicto de ownership/versiones, RLS insuficiente, autor de código concurrente, falta de recursos o rúbrica ambigua. No ejecutar SQL, desplegar Edge Functions ni activar flags sin autorización expresa.

### Continuación para Codex (solamente tras autorización de ejecución)
“Lee el contrato `docs/gliax/r19.5/CONTRATO_UNICO_CORRECCION_SEGURA_R195_V1_20261202.md` desde la rama documental y su reconciliación. Antes de tocar código verifica rama, HEAD, worktrees y escritores activos; aporta el diff local reportado de `a433afbb...` y contrástalo con la rama R19.5 y las fuentes RC R4/SU R3. Prepara solo la solución mínima de server-authoritative grade en rama aislada, tests SEC-01–16 y migración reversible propuesta **sin ejecutar**. Detente ante incompatibilidades del esquema o ownership. No merge ni deploy.”
