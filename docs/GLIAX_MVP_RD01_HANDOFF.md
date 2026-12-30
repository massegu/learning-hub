# GLIAX MVP-RD01 — Documento de continuidad técnica y editorial (Handoff entre agentes)

- **Repositorio:** `massegu/learning-hub`
- **Producto cubierto:** **GLIAX** (plataforma web de entrenamiento cognitivo para edades 6–18 años). No asumir que todos los archivos del repositorio pertenecen a GLIAX.
- **Ramas recientes de trabajo:**
  - Fase 0: `feat/gliax-mvp-rd01-fase0` (`4e820cdb069ee80ef1ed877bc4891766dd8c3599`, CI `#52399492315` PASS)
  - Paquete P1 (saneamiento funcional): `fix/gliax-mvp-rd01-p1-functional` (`4cce761a194c3e90cf4f053d27c8b5af5e669853`, CI `#52639548394` PASS, desplegado en Staging preview `https://f0ae2247.gliax-staging.pages.dev`)
  - **Paquete P2 (en curso local):** `feat/gliax-mvp-rd01-p2-executive-families` (basada en `4cce761a194c3e90cf4f053d27c8b5af5e669853`; aún **sin push ni despliegue**)
- **Fecha de actualización:** 2026-12-30
- **Propósito:** permitir que cualquier agente (Gemini, Claude, GPT, Codex u otro) retome el rediseño **GLIAX MVP-RD01** con trazabilidad verificable en el repositorio, sin depender del historial previo de conversación y respetando estrictamente qué está aprobado, qué está pendiente de aprobación y qué está prohibido tocar.

> **Regla de oro para cualquier agente que lea este documento:**
> 1. Lee siempre `AGENTS.md` y `.agents/skills/gliax-development/SKILL.md` antes de editar nada.
> 2. **Nunca presentes propuestas del plan MVP-RD01 como decisiones ya aprobadas.**
> 3. **Nunca confundas verificación técnica (tests/CI) con validación pedagógica o editorial**, ni verificación local/CI con verificación en Staging o producción reales.

---

## 1. Objetivo del rediseño MVP-RD01 y criterios de calidad comercial

El despliegue técnico de GLIAX R19.5 en Staging superó las pruebas de configuración y seguridad, pero la revisión funcional y editorial detectó defectos graves de claridad, navegación, corrección y presentación que impiden considerarlo un MVP comercial.

**Objetivo:** convertir GLIAX en una plataforma de entrenamiento cognitivo con actividades claras, rigurosas, visualmente cuidadas y adaptadas al desarrollo evolutivo (6–18 años), maximizando la reutilización sobre la pila existente (HTML/CSS/JS/SVG/WebP + Supabase + Cloudflare Pages), con **coste externo adicional cero** en las Fases 0–3.

### Criterios de aceptación para considerar GLIAX un MVP comercial
1. **Claridad de navegación (0 ambigüedades):** en todas las franjas (6–18 años), las áreas cognitivas son accesibles desde el primer pantallazo; *Funciones ejecutivas* se organiza en cinco familias operativas sin duplicidades ni muros de botones; *Atención* no duplica *Busca y compara* con *Búsqueda y secuencias*; no existen botones rotos ni etiquetas contradictorias.
2. **Rigor cognitivo y evaluación determinista (decisión editorial aprobada):** GLIAX **no utilizará respuestas libres escritas** como modalidad ordinaria de resolución; cero casos insatisfacibles sin regla explícita (`EC193`); cero pistas delatoras (temporizador No-Go en `AR`); *Descubre la regla* permite probar hipótesis antes de evaluar; *Descubre quién* no envía respuestas por toque accidental.
3. **Coherencia visual y legibilidad:** estímulos reconocibles (sin simulaciones digitales artificiales/rotas ni metadatos crudos); cabecera compacta sin pilas repetitivas de tarjetas antes del ejercicio; legibilidad verificada en 1440 px y 390 px; accesibilidad teclado y objetivos táctiles ≥ 44×44 px; fichas DOCX coherentes en todos sus modos y con opciones visibles.
4. **Separación editorial estricta:** ninguna actividad en `validationStatus: 'draft'` aparece en el catálogo ordinario ni en producción hasta contar con validación pedagógica explícita; trazabilidad íntegra de todos los identificadores editoriales históricos (`CP*`, `IN*`, `AR*`, `PL193*`, `EC193*`, `SU193*`, `RT193*`, `CP195-*`), sin borrar registros del banco ni alterar puntuaciones históricas.
5. **Seguridad y privacidad intactas:** `verify_jwt=true` en Edge, RLS intacto, cero escrituras de datos de menores desde pilotos `draft` sin contrato aprobado, pagos aislados y desactivados en Staging (`billingEnabled: false`), cero regresiones en `r195-qa.yml`.

---

## 2. Estado real por fases (completado vs. pendiente vs. no verificado)

| Fase / Hito | Estado real | Alcance verificado | Qué NO está verificado o sigue pendiente |
| --- | --- | --- | --- |
| **Lotes previos R19.5 (Lotes 0–3, 4, 4B, 4C)** | **Completado, consolidado y respaldado** | Consolidados en `integration/gliax-r195-consolidated-20261228` (`16eab294`). Incluye limpieza de navegación V2, ocultación de menús `R19.2` en UI infantil, rediseño *¿Qué necesitas saber?* por tarjetas (`CognitiveFamilies.information`), `ActivityShell` sin barra vertical decorativa y los 9 pilotos visuales `draft`. | Las 9 variantes visuales permanecen en `draft`, sin validación editorial final ni persistencia de resultados. |
| **MVP-RD01 — Fase 0** | **Completada, verificada en CI y desplegada en Staging** | Galería privada `#visualReviewGallery` (`?visualPreview=1` *fail-closed*), orden cognitivo `orderedAreas()` en `#home`, etiqueta «Matemáticas», `{professional:true}` en `#printCognitive`, y `browser-gliax-r195-visual-pilots.py` en `r195-qa.yml` (`4e820cdb`). | Flujo de *«Elegir actividad»* y unificación de encabezados DOCX quedan para fases posteriores. |
| **MVP-RD01 — Paquete P1 (saneamiento funcional)** | **Completado, CI PASS (`#52639548394`) y publicado en Staging P1 (`f0ae2247`)** | `fix/gliax-mvp-rd01-p1-functional` (`4cce761a`): P1-01 (`RouteBoard` dinámico con alcanzabilidad BFS y retroceso parcial), P1-02 (paridad visual del temporizador en Go y No-Go en `AR` + concordancia «es rojo» en `AR193`), P1-03 (normalización superficial preservando `ñ` en respuestas abiertas sin deriva semántica), P1-04 (recuperación de *Mira y actúa* abriendo `movement` cuando `AR` sustituye `symbols`), P1-05 (aclaración de selección no vacía y contraejemplos no ambiguos en los 75 casos `EC193-*`). | Quedan verificaciones funcionales humanas en Staging; la sincronización de 1 línea en Edge (`cognitive-families.js`) es 100 % compatible con v9 sin requerir despliegue inmediato. |
| **MVP-RD01 — Paquete P2 (5 familias ejecutivas y fin de respuestas abiertas)** | **Implementado y verificado localmente en `feat/gliax-mvp-rd01-p2-executive-families`** | Registro único [js/gliax-executive-families.js](file:///home/antigravity/massegu/learning-hub/js/gliax-executive-families.js) + [css/gliax-executive-families.css](file:///home/antigravity/massegu/learning-hub/css/gliax-executive-families.css): 5 familias operativas (*Organiza y planifica*, *Descubre y cambia la regla*, *Investiga y deduce*, *Adáptate al cambio*, *Comprueba y mejora*) con filtro por familia, identidades *Explora / Desafía / Resuelve*, «Sesión aleatoria» acotada al área, `CognitiveFamilies.information` (120 tarjetas estructuradas) visible de nuevo en *Investiga y deduce*, conversión Categoría A de los 15 casos `IN01..IN14` + `IN-06 complete-data` a selección estructurada sin `<textarea>`, y exclusión reversible de 58 casos Categoría B (`IN15`, `IN193-01`, 56 `IN193-B3/B9`) y 3 Categoría C conservando todos los IDs históricos. | **Sin push, sin CI remoto (`r195-qa.yml`) y sin despliegue en Staging.** Rediseños editoriales Categoría B (58 casos) y validación neuropsicológica/editorial humana pendientes de aprobación expresa. |
| **MVP-RD01 — Paquete P3 (Simulaciones digitales, Memoria y rediseño cognitivo)** | **Pendiente (NO iniciado)** | Reconstrucción visual/funcional de formatos defectuosos de *Simulaciones digitales* (`app`, `message`, `form`, `search`, `clip`/`post`/`story`/`notice`), *Descubre la regla* (prueba real de hipótesis), *Descubre quién* (sin auto-envío `resolveLast`) y limpieza de *Atención* (*Busca y compara* vs. *Búsqueda y secuencias*). | Requiere autorización explícita previa. |
| **MVP-RD01 — Fase 4** | **Pendiente (NO iniciada)** | Revisión pedagógica formal de los 9 pilotos visuales 4C, decisión de promoción desde `draft`, diseño de persistencia segura (si se aprueba) y política controlada para cuentas QA en Staging. | Requiere validación editorial por la responsable y revisión de RLS/privacidad si se añade persistencia. |
| **GLIAX Adventures** | **Separado / exploratorio** | Investigación de herramientas ya entregada por separado; no implementado en este repositorio. | No mezclar con el alcance de MVP-RD01 salvo orden expresa. |
| **PL13 (R7.1)** | **Cerrado y prohibido** | Respaldado externamente; fuera de alcance. | **Prohibido activar, integrar o reabrir.** |

---

## 3. Arquitectura y principales módulos

### 3.1 Frontend estático (sin bundler)
`index.html` carga secuencialmente más de 50 scripts globales en `js/` y múltiples hojas CSS en `css/`.

| Subsistema | Archivos clave | Notas técnicas críticas |
| --- | --- | --- |
| **Núcleo de aplicación y navegación** | `index.html`, `js/app.js`, `js/config.js`, `js/curriculum.js` | `app.js` controla secciones (`#home`, `#training`, `#visualReviewGallery`, `#exercise`, `#sessionBuilder`, `#homework`, `#progress`), `switchSection()`, `setupExercise()`, `renderV2Panel()`, `renderHomeLevels()`, `#printCognitive`. Mantener exactamente `classList.toggle('exercise-focus',id==='exercise')` por contrato de `tests/redesign-2026.test.js`. |
| **Panel Profesional V2** | `js/gliax-v2-panel.js`, `css/gliax-v2-panel.css` | Renderiza `#v2ProfessionalPanel` dentro de `#home`. La regla `#home.v2-home-ready > :not(...)` oculta nodos hijos de `#home` no permitidos; `#r195VisualReviewBanner` está explícitamente exceptuado (y oculto por `.hidden` cuando no está activo). |
| **Pilotos visuales R19.5 (Lotes 4 / 4B / 4C + Fase 0)** | `js/gliax-r195-visual-model.js`, `js/gliax-r195-visual-components.js`, `css/gliax-r195-visual.css`, `css/gliax-r195-routeboard-v3.css`, `assets/routeboard/*`, `assets/visual/*` | 9 variantes `draft` (`CP195-J2-04{,-MEM,-FLEX}`, `CP195-J1-13{,-BAL,-DIST}`, `CP195-J1-07{,-ORD,-EQ}`). Puerta *fail-closed* `GliaxR195VisualModel.enabled(window)`: solo `true` en loopback local o Staging (`LH_CONFIG.staging === true`) con `?visualPreview=1`; **siempre `false` en producción**. Exporta `catalog()` (9 variantes) y `available(ageBand, level)` (`SCOPE_MATRIX` sin forzar franjas no calibradas). Cero llamadas de red ni persistencia Supabase. |
| **Shell de actividad y capas visuales** | `css/gliax-activity-shell.css`, `css/redesign-2026.css`, `css/gliax-theme.css`, `css/age-designs.css`, `css/ui-refresh.css`, `css/styles.css`, `js/v16*.js` | Existen 7 hojas CSS + overrides dinámicos heredados `js/v16*.js`. En Fase 0, `#visualReviewGallery` evita la clase `.exercise-card` para que `v16` no inyecte la barra de pasos de ejercicios dentro de la galería. |
| **Motores de ejercicios cognitivos** | `js/cognitive-families.js`, `js/cognitive-renderer.js`, `js/executed-tasks.js`, `js/executed-renderer.js`, `js/gliax-r194-rule-discovery.js`, `js/gliax-r192-practice.js`, `js/gliax-r192-in.js`, `js/gliax-r192-goal-change.js`, `js/gliax-r193-digital.js`, `js/gliax-r193-editorial-*.js`, `js/communication-content.js`, `js/activity-model.js` | **Regla crítica de paridad:** `js/cognitive-families.js` y `supabase/functions/request-learning-content/cognitive-families.js` (o equivalente en Edge) deben mantenerse sincronizados (verificado por `tests/gliax-ux-editorial-recovery.test.js`). |
| **Antirrepetición y longitudinal** | `js/gliax-r195-antirepetition.js`, `js/gliax-r193-longitudinal.js`, `r193-longitudinal.json` | Flags opt-in desactivados por defecto en código fuente (`r195AntiRepetition` OFF; `r193-longitudinal.json` con `{"enabled":false}`). |
| **Fichas imprimibles (DOCX/ZIP)** | `js/docx.js`, `js/worksheet-builder.js` | Exportación `.docx`/`.zip` en cliente (`docx@8.5.0`, `jszip@3.10.1`). En Staging, `tools/staging/build_cloudflare.py` empaqueta las bibliotecas localmente. |

### 3.2 Backend y empaquetado
- **Supabase Staging (`GLIAX_staging_qa`):** project ref `wejcfaralctolzxjbcil`.
  - Edge Function `request-learning-content`: **29 módulos** en `supabase/functions/request-learning-content/`. Versión activa en Staging: **v9**, `ACTIVE`, `verify_jwt=true`, `ezbr_sha256=f2125131e47978c999802065d40340cd8681d72cb4c2a7231492def705205a90`.
  - Preflight SQL de solo lectura (`supabase/diagnostics/r193-longitudinal-preflight.sql` + `has_column_privilege` en `accounts` y `worksheet_favorites`): **PASS** (no requiere migraciones SQL actuales).
  - Respaldo local de la versión anterior R19.3 (v7) conservado por la propietaria fuera del repositorio + reconstruible desde el commit `063f53a90d2f0db02dff659548ac266559476bd5` (28 módulos, ensayo `bundleOnly=true` PASS).
- **Supabase Producción:** project ref `duvdwsbzrivtxgeqvsln`. **NO TOCAR.**
- **Empaquetado Staging:** `tools/staging/build_cloudflare.py` (invocado exclusivamente por el workflow manual con aprobación en la rama independiente `ops/staging-package`, con pagos desactivados y controles de aislamiento frente a producción).
- **Cloudflare Pages:**
  - `learning-hub-5n9` (producción): rama `main`, despliegues automáticos de producción activados, Preview branch = `None`. **NO TOCAR.**
  - `gliax-staging` (`https://gliax-staging.pages.dev`): despliegues automáticos pausados; publicación únicamente manual tras autorización expresa.

---

## 4. Mapa de ramas, commits y pruebas verificadas

### 4.1 Ramas relevantes y su política

| Rama | SHA verificado | Rol | Política |
| --- | --- | --- | --- |
| `main` | `8da7383cfb1ac8cafdba3caffcecaf0907a946f1` | Producción (`learning-hub-5n9` + GitHub Pages) | **Protegida — NO modificar** |
| `desarrollo` | `8da7383cfb1ac8cafdba3caffcecaf0907a946f1` | Referencia histórica | **Protegida — NO modificar** |
| `release/gliax-mvp-enero-2027-candidate` | `1554cca00a2b3fe21d620f94d25895720de8ccf6` | Candidata MVP inicial (R19.5 + Panel V2) | **Congelada — NO modificar** |
| `integration/gliax-r195-consolidated-20261228` | `16eab2943b3c383f8179092b6fcff44bb2512548` | Consolidación R19.5 (Lotes 1–4C); base Edge v9 | **Punto de recuperación — NO modificar** |
| `feat/gliax-mvp-rd01-fase0` | `4e820cdb069ee80ef1ed877bc4891766dd8c3599` | MVP-RD01 Fase 0 (CI `#52399492315` PASS) | **Congelada — NO modificar** |
| `fix/gliax-r195-routeboard-dynamic-deadlock` | `25ca8cc6abc3d99afbfe59313dff782430a4737f` | Fix RouteBoard dinámico (CI `#52418245962` PASS) | **Congelada — NO modificar** |
| `fix/gliax-mvp-rd01-p1-functional` | `4cce761a194c3e90cf4f053d27c8b5af5e669853` | **MVP-RD01 P1** (CI `#52639548394` PASS, Staging `f0ae2247`) | **Base P2 — NO modificar** |
| `ops/staging-package` | `fe06697f21b948f9e5e61204e73e0f0691131895` | Workflow manual ZIP Staging (pinned a P1 `4cce761a`) | **No modificar sin autorización** |
| `feat/gliax-mvp-rd01-p2-executive-families` | *(commit local P2)* | **Rama activa local de MVP-RD01 P2** | Sin push ni despliegue hasta autorización |

*(También existen ramas locales históricas de respaldo de los lotes previos `feat/gliax-r195-ux-editorial-recovery` `9ef9bc1`, `feat/gliax-r195-lot4-visual-pilots` `92d0437`, `feat/gliax-r195-lot4b-visual-polish` `decac093`, `feat/gliax-r195-lot4c-cognitive-progression` `16eab294`: conservar intactas).*

### 4.2 Ejecuciones de CI verificadas
- **`#52191264880`** (`r195-qa.yml`, `integration/gliax-r195-consolidated-20261228`, `16eab294`): **PASS**.
- **`#52399492315`** (`r195-qa.yml`, `feat/gliax-mvp-rd01-fase0`, `4e820cdb`): **PASS** (incluye `browser-gliax-r195-visual-pilots.py`).
- **`#52418245962`** (`r195-qa.yml`, `fix/gliax-r195-routeboard-dynamic-deadlock`, `25ca8cc6`): **PASS**.
- **`#52639548394`** (`r195-qa.yml`, `fix/gliax-mvp-rd01-p1-functional`, `4cce761a`): **PASS** (81 suites Node, Python `unittest`, 9 suites Playwright).
- **P2 (`feat/gliax-mvp-rd01-p2-executive-families`):** verificado localmente en Node, Python y Chromium; **pendiente de push y CI remoto (`r195-qa.yml`) tras autorización**.

---

## 5. Defectos identificados en la auditoría MVP-RD01 (evidencia en repositorio)

| ID | Área / Módulo | Defecto verificado | Gravedad | Estado actual | Evidencia en código |
| --- | --- | --- | :---: | --- | --- |
| **D01** | Portada V2 (`#home`) | `areas.slice(0,5)` sin `orderedAreas()` ocultaba áreas cognitivas en perfiles 10–18 (`primary`/`middle`/`teen`). | Crítica | **Corregido en Fase 0** (`0f7e80ef`) | `js/app.js` (`renderV2Panel`), `js/gliax-v2-panel.js:72` |
| **D02** | Botón «Elegir actividad» y etiqueta `division` | «Elegir actividad» y «Ver todas →» abrían `#training` y `division` pasaba de *Matemáticas* a *Divisiones*. | Alta | **Parcial:** etiqueta *Matemáticas* unificada en Fase 0; flujo «Elegir actividad» pendiente | `js/gliax-v2-panel.js:82,95`, `js/app.js` |
| **D03** | VisualBoard R19.5 (`?visualPreview=1`) | Sin acceso visible en `#home` y oculto en 7/15 combinaciones. | Alta | **Corregido en Fase 0** (`0f7e80ef`) vía galería privada `#visualReviewGallery` *fail-closed* | `index.html`, `js/app.js`, `js/gliax-r195-visual-model.js` |
| **D04** | Atención: *Búsqueda y secuencias* vs. *Busca y compara* | Solapamiento y estado `aria-pressed` inicial inconsistente en *Atención*. | Alta | **Abierto (P3)** | `js/app.js`, `supabase/functions/request-learning-content/index.ts` |
| **D05** | Simulaciones digitales | Representaciones poco reconocibles (`app`, `message`, `form`, `search`, `clip`/`post`/`story`/`notice`). | Crítica | **Abierto (P3)** | `js/activity-model.js`, `js/gliax-r193-digital.js`, `js/communication-content.js` |
| **D06** | *Adivina / Descubre la regla* | No permite probar hipótesis antes de transferencia; regla `color` nunca correcta. | Crítica | **Abierto (P3)** | `js/gliax-r194-rule-discovery.js` |
| **D07** | *Descubre quién* | N1 trivial; tarjetas genéricas; auto-envío `resolveLast` sin confirmación. | Alta | **Abierto (P3)** | `js/cognitive-families.js`, `js/cognitive-renderer.js` |
| **D08** | Respuestas abiertas escritas y falsos negativos | `digitalCompletion` sin normalización; 76 casos `IN` con `<textarea>`; `La palabra que encaja` sensible a puntuación. | Crítica | **Resuelto en P1 (normalización) y P2 (0 `<textarea>` ordinarios en Funciones Ejecutivas: 15 Cat. A convertidos, 58 B + 3 C excluidos reversiblemente + `CognitiveFamilies.information` visible)**; conversión en áreas fuera de `executive` para P3 | `js/gliax-executive-families.js`, `js/gliax-r192-practice.js`, `js/app.js`, `js/cognitive-families.js` |
| **D09** | Funciones ejecutivas: contradicciones, pistas, `Mira y actúa` y navegación | `EC193` selección vacía/contraejemplo; temporizador No-Go en `AR`; concordancia `AR193`; `Mira y actúa` bloqueado por `AR`; muro de 15 botones sin familias. | Crítica | **Resuelto en P1 (D09a–f) y P2 (5 familias operativas + filtro por familia + refresco por nivel)** | `js/gliax-executive-families.js`, `js/app.js`, `js/gliax-r192-practice.js`, `js/gliax-r193-editorial-logic.js`, `js/gliax-r193-editorial-routing.js` |
| **D10** | Maquetación y legibilidad de `#exercise` | Muro de botones en `executive` y colisiones `v16*`. | Alta | **Parcial:** navegación de `executive` estructurada en 5 familias en P2; limpieza global de cajas/`v16*` pendiente | `css/gliax-executive-families.css`, `index.html` |
| **D11** | Inconsistencia entre modos de fichas DOCX | `#printCognitive` omitía `{professional:true}`; encabezados distintos entre modos. | Alta | **D11b corregido en Fase 0**; **D11a pendiente** | `js/app.js`, `js/worksheet-builder.js`, `js/docx.js` |
| **D12** | «Sesión aleatoria» dentro de un área | Saltaba a otras áreas del perfil al lanzarse desde `executive`. | Media | **Corregido en P2 para Funciones Ejecutivas** (`startRandomSession()` acotado a `executive`) | `js/app.js` |
| **D13** | Cuenta de prueba caducada en Staging | El control de suscripción en Edge bloquea pruebas autenticadas en Staging si el trial caducó. | Media (QA) | **Abierto (Fase 4 / política QA Staging)** | Observado en Staging |

---

## 6. Decisiones aprobadas vs. propuestas pendientes de aprobación

### 6.1 Decisiones APROBADAS (vigentes — preservar siempre)
- Unificación de navegación y eliminación de accesos duplicados principales en Panel V2.
- Retirar de la interfaz infantil las etiquetas/menús «Práctica en memoria R19.2» **sin borrar registros ni datos del banco**.
- **Reorganización de Funciones Ejecutivas en cinco familias operativas** (categorías de navegación, no taxonomía neuropsicológica estricta): *Organiza y planifica*, *Descubre y cambia la regla*, *Investiga y deduce*, *Adáptate al cambio* y *Comprueba y mejora*, con identidades evolutivas *Explora* (6–10), *Desafía* (11–12) y *Resuelve* (13–18), manteniendo niveles 1–3 independientes de la edad.
- **Eliminación de respuestas abiertas escritas del catálogo ordinario:** GLIAX no utilizará respuestas libres escritas como modalidad ordinaria de resolución (aplicado en P2 a Funciones Ejecutivas y vigente para P3).
- Estética 2D ilustrada del **Lote 4B** y progresión cognitiva del **Lote 4C** para los 9 pilotos visuales, manteniéndolos en `validationStatus: 'draft'`, `visualPreviewOnly: true` y **sin persistencia de resultados personales**.
- **Fase 0 y Paquete P1:** galería privada `?visualPreview=1` (*fail-closed*), orden cognitivo en `#home`, `{professional:true}` en `#printCognitive`, `RouteBoard` dinámico alcanzable con retroceso parcial, paridad temporal Go/No-Go en `AR`, normalización superficial con `ñ`, recuperación de `Mira y actúa` y aclaración no vacía de `EC193`.
- Prohibición de activar PL13 (R7.1) y de tocar `main`, `desarrollo`, producción, Stripe o Supabase sin autorización expresa.

### 6.2 Propuestas PENDIENTES de aprobación expresa (NO implementar sin orden explícita)
- **P2 — Rediseños editoriales Categoría B (58 casos `IN`):** `IN15`, `IN193-01` y 56 casos de `IN193-B3/B9` (incluyendo `IN193-B9-11` *tarjetas-iguales*). Están excluidos reversiblemente del catálogo ordinario y requieren aprobación de sus opciones/distractores antes de incorporarse como selección estructurada.
- **P3 — Simulaciones digitales y Memoria:** reconstrucción visual/funcional de los formatos defectuosos (`app`, `message`, `form`, `search`, `clip`/`post`/`story`/`notice`), retirada de respuestas escritas residuales en áreas no ejecutivas (`reading` `digitalCompletion`, `communication` `self`, `words` libre) y rediseño cognitivo de *Descubre la regla* y *Descubre quién* + limpieza de *Atención*.
- **Fase 4 (pilotos 4C y QA Staging):** validación pedagógica formal para promocionar o mantener en `draft` cualquiera de las 9 variantes visuales, contrato de persistencia/RLS si se aprueban, y política de cuenta QA para Staging.
- **Publicación de P2 en CI / Staging:** requiere autorización expresa para subir `feat/gliax-mvp-rd01-p2-executive-families`, lanzar `r195-qa.yml`, actualizar `ops/staging-package` y desplegar en `gliax-staging`.

---

## 7. Restricciones de seguridad, protección de datos y despliegue

1. **Ramas y entornos protegidos:** nunca modificar `main`, `desarrollo`, `release/gliax-mvp-enero-2027-candidate`, `integration/gliax-r195-consolidated-20261228`, `feat/gliax-mvp-rd01-fase0`, `fix/gliax-mvp-rd01-p1-functional`, `ops/staging-package`, Supabase producción (`duvdwsbzrivtxgeqvsln`), Cloudflare producción (`learning-hub-5n9` / `gliax.app`) ni facturación/Stripe sin autorización explícita.
2. **Privacidad de menores y datos reales:** nunca cometer ni registrar claves, tokens, correos reales ni datos de alumnos/pacientes. Usar exclusivamente perfiles y fixtures sintéticos en pruebas. No debilitar Auth, `verify_jwt`, RLS, CSP ni controles de aislamiento para hacer pasar una prueba.
3. **Aislamiento de pilotos `draft`:** `GliaxR195VisualModel.enabled(window)` debe permanecer estrictamente *fail-closed* (nunca activo en `gliax.app` ni sin `?visualPreview=1` en Staging). Cero escrituras en `learner_results`, `content_seen` u otras tablas desde los pilotos `draft`.
4. **Integridad del banco editorial y resultados históricos:** no borrar casos ni cambiar `caseId` históricos; toda exclusión del catálogo ordinario (Categoría B/C) debe permanecer reversible y sin reinterpretar puntuaciones anteriores.
5. **Despliegues y CI:** antes de cualquier `git push`, comprobar qué workflows se disparan y verificar que ninguno despliega a Staging o producción. `r195-qa.yml` debe conservar `permissions: contents: read` y cero pasos de despliegue.

---

## 8. Procedimiento reproducible para retomar el trabajo y verificar el estado

Antes de modificar cualquier archivo en una nueva sesión, ejecutar en modo lectura:

```bash
# 1. Confirmar rama, commit exacto, árbol limpio y remotos
git status --short
git rev-parse --abbrev-ref HEAD
git log -n 4 --oneline
git ls-remote --heads origin main desarrollo feat/gliax-mvp-rd01-fase0 fix/gliax-mvp-rd01-p1-functional ops/staging-package

# 2. Pruebas Node dirigidas P1 + P2 (rápidas, sin dependencias npm externas)
node --test tests/gliax-mvp-rd01-p2.test.js tests/gliax-mvp-rd01-p1.test.js tests/gliax-r195-visual-pilots.test.js tests/gliax-r192-in.test.js tests/gliax-r193-editorial-inquiry-rules.test.js tests/gliax-ux-editorial-recovery.test.js tests/gliax-v2-panel.test.js tests/redesign-2026.test.js

# 3. Pruebas Python unittest
python3 -m unittest tests/test_beta_web.py tests/test_deployment.py

# 4. Prueba Chromium de los 9 pilotos visuales, galería ?visualPreview=1 y fail-closed
#    (si usas Chrome del sistema, añade CHROMIUM_EXECUTABLE=/usr/bin/google-chrome)
python3 tests/browser-gliax-r195-visual-pilots.py
```

### Notas sobre entornos offline vs. CI
- Si el entorno local no tiene `node_modules/` ni acceso a `registry.npmjs.org`, las 5 suites Node que requieren `@electric-sql/pglite`, `docx` o `jszip` (`billing-integrity.test.js`, `privacy-database.test.js`, `reconstruction-dg.test.js`, `reconstruction-h.test.js`, `worksheet.test.js`) y `tests/browser-gliax-r192.py` (exportación `.xlsx` con `jszip`) deben verificarse en GitHub Actions mediante el workflow aislado `r195-qa.yml` tras autorización expresa de push.

---

## 9. Próximas tareas priorizadas (todas pendientes de autorización expresa)

1. **Respaldo remoto, CI y Staging de P2:** tras revisar el informe y las capturas de P2, autorizar push de `feat/gliax-mvp-rd01-p2-executive-families`, ejecución de `r195-qa.yml` y empaquetado controlado en `ops/staging-package` para probar P2 en Cloudflare Staging (100 % compatible con la Edge Function v9 actual).
2. **Aprobación editorial de propuestas Categoría B (58 casos `IN`):** decidir qué lote de casos `IN15` / `IN193-01` / `IN193-B3/B9` pasa a selección estructurada con distractores aprobados.
3. **Paquete P3 (Simulaciones digitales, Memoria y rediseño cognitivo):** reconstruir los formatos defectuosos de *Simulaciones digitales*, eliminar respuestas abiertas escritas residuales en áreas no ejecutivas, rediseñar *Descubre la regla* y *Descubre quién* y limpiar la duplicidad en *Atención*.
4. **Fase 4 (pilotos visuales 4C y QA Staging):** validación pedagógica formal de las 9 variantes `draft`, contrato de persistencia si se promocionan y política de cuenta QA en Staging.
