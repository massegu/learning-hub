# GLIAX MVP-RD01 — Documento de continuidad técnica y editorial (Handoff entre agentes)

- **Repositorio:** `massegu/learning-hub`
- **Producto cubierto:** **GLIAX** (plataforma web de entrenamiento cognitivo para edades 6–18 años). No asumir que todos los archivos del repositorio pertenecen a GLIAX.
- **Rama de trabajo activa:** `feat/gliax-mvp-rd01-fase0`
- **Base de la rama:** `16eab2943b3c383f8179092b6fcff44bb2512548` (`integration/gliax-r195-consolidated-20261228`)
- **Commit previo verificado en CI:** `0f7e80efdbb89d512b00d332bc257e3952cd4ff2` (CI `r195-qa.yml` run `#52395528412`, `success`)
- **Fecha de actualización:** 2026-12-28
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
1. **Claridad de navegación (0 ambigüedades):** en todas las franjas (6–18 años), las áreas cognitivas son accesibles desde el primer pantallazo; *Funciones ejecutivas* muestra una jerarquía compacta y sin duplicidades; *Atención* no duplica *Busca y compara* con *Búsqueda y secuencias*; no existen botones rotos ni etiquetas contradictorias.
2. **Rigor cognitivo y evaluación justa:** cero casos insatisfacibles (`EC193-B2-02` retirado/corregido); cero pistas delatoras (temporizador No-Go en `AR`); cero falsos negativos por tildes, artículos o paráfrasis válidas en respuestas abiertas; *Descubre la regla* permite probar hipótesis antes de evaluar; *Descubre quién* no envía respuestas por toque accidental.
3. **Coherencia visual y legibilidad:** estímulos reconocibles (sin simulaciones digitales artificiales/rotas ni metadatos crudos); cabecera compacta sin pilas repetitivas de tarjetas antes del ejercicio; legibilidad verificada en 1440 px y 390 px; accesibilidad teclado y objetivos táctiles ≥ 44×44 px; fichas DOCX coherentes en todos sus modos y con opciones visibles.
4. **Separación editorial estricta:** ninguna actividad en `validationStatus: 'draft'` aparece en el catálogo ordinario ni en producción hasta contar con validación pedagógica explícita; trazabilidad íntegra de todos los identificadores editoriales históricos (`CP*`, `IN*`, `AR*`, `PL193*`, `EC193*`, `SU193*`, `RT193*`, `CP195-*`), sin borrar registros del banco.
5. **Seguridad y privacidad intactas:** `verify_jwt=true` en Edge, RLS intacto, cero escrituras de datos de menores desde pilotos `draft` sin contrato aprobado, pagos aislados y desactivados en Staging (`billingEnabled: false`), cero regresiones en `r195-qa.yml`.

---

## 2. Estado real por fases (completado vs. pendiente vs. no verificado)

| Fase / Hito | Estado real | Alcance verificado | Qué NO está verificado o sigue pendiente |
| --- | --- | --- | --- |
| **Lotes previos R19.5 (Lotes 0–3, 4, 4B, 4C)** | **Completado, consolidado y respaldado** | Consolidados en `integration/gliax-r195-consolidated-20261228` (`16eab294`). Incluye limpieza de navegación V2, ocultación de menús `R19.2` en UI infantil, rediseño *¿Qué necesitas saber?* por tarjetas, `ActivityShell` sin barra vertical decorativa en títulos, y los 9 pilotos visuales `draft` (`RouteBoard A/B/C`, `ObjectBoard 1–3`, `TryAndRevise 1–3`) con estética 4B y progresión cognitiva 4C. | Las 9 variantes visuales permanecen en `draft`, sin validación editorial final ni persistencia de resultados. |
| **Staging R19.5 actual (base anterior a Fase 0)** | **Desplegado (revisión `16eab294`)** | Edge Function `request-learning-content` **v9** (`ACTIVE`, `verify_jwt=true`, HTTP 401 verificado sin JWT y con JWT inválido desde Windows) + frontend empaquetado desde `16eab294` (artefacto `#18084761458`, run `#52377570444`) desplegado manualmente en `https://gliax-staging.pages.dev/`. | Staging **todavía NO incluye la Fase 0** (`0f7e80ef` y posteriores). |
| **MVP-RD01 — Fase 0** | **Completada en rama de trabajo (`feat/gliax-mvp-rd01-fase0`)** | (1) Galería privada de revisión visual `#visualReviewGallery` con banner `#r195VisualReviewBanner` (*fail-closed*: solo con `?visualPreview=1` en Staging/local; bloqueada en `gliax.app` y en Staging normal) que expone las 9 variantes `draft` con selector de tema (*Explora / Desafía / Resuelve*) y 0 escrituras en Supabase. (2) Orden cognitivo (`orderedAreas()`) en Panel V2 `#home` para edades 10–18 (`primary`/`middle`/`teen`) y etiqueta coherente **«Matemáticas»** en `#home`, `#training` y `#sectionTitle`. (3) Corrección de `#printCognitive` pasando `{ professional: true }` a `WorksheetGenerator.generate()`. (4) Integración de `tests/browser-gliax-r195-visual-pilots.py` en `.github/workflows/r195-qa.yml` + este documento de continuidad. | **No desplegada en Staging ni en producción.** No verificada todavía en el host real `gliax-staging.pages.dev` (verificada en local y CI aislado). El botón *«Elegir actividad»* aún abre `#training` (pendiente de decisión en Fase 1/2). |
| **MVP-RD01 — Fase 1** | **Pendiente (NO iniciada)** | Saneamiento de defectos críticos de corrección, pistas delatoras, falsos negativos y duplicidades (D04, D05, D08, D09). | Requiere autorización explícita previa (especialmente qué ítems/simulaciones se ocultan temporalmente del catálogo visible). |
| **MVP-RD01 — Fase 2** | **Pendiente (NO iniciada)** | Reorganización de *Funciones ejecutivas* en 5 familias candidatas, limpieza de maquetación `#exercise` / colisiones `v16*`, y unificación visual de los modos de fichas DOCX (D02, D10, D11a, D12). | Requiere aprobación editorial explícita del mapa de 5 familias. |
| **MVP-RD01 — Fase 3** | **Pendiente (NO iniciada)** | Rediseño cognitivo de *Descubre la regla* (prueba real de hipótesis antes de transferencia + regla `color`) y *Descubre quién* (tarjetas ilustradas, quitar auto-envío `resolveLast`, calibración N1) (D06, D07). | Requiere aprobación de prototipo/especificación pedagógica. |
| **MVP-RD01 — Fase 4** | **Pendiente (NO iniciada)** | Revisión pedagógica formal de los 9 pilotos visuales 4C, decisión de promoción desde `draft`, diseño de persistencia segura (si se aprueba) y política controlada para cuentas QA en Staging (D13). | Requiere validación editorial por la responsable y revisión de RLS/privacidad si se añade persistencia. |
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
| `integration/gliax-r195-consolidated-20261228` | `16eab2943b3c383f8179092b6fcff44bb2512548` | Consolidación R19.5 (Lotes 1–4C); base desplegada en Staging | **Punto de recuperación — NO modificar** |
| `ops/staging-package` | `042e1464e8a4e7d4356e9977d5c4854423b85db1` | Workflow manual de empaquetado ZIP Staging (con reviewer `massegu`) | **No modificar sin autorización** |
| `feat/gliax-mvp-rd01-fase0` | `0f7e80efdbb89d512b00d332bc257e3952cd4ff2` *(+ commit actual de CI VisualBoard y handoff)* | **Rama activa de trabajo de MVP-RD01 Fase 0** | Única rama autorizada actualmente |

*(También existen ramas locales históricas de respaldo de los lotes previos `feat/gliax-r195-ux-editorial-recovery` `9ef9bc1`, `feat/gliax-r195-lot4-visual-pilots` `92d0437`, `feat/gliax-r195-lot4b-visual-polish` `decac093`, `feat/gliax-r195-lot4c-cognitive-progression` `16eab294`: conservar intactas).*

### 4.2 Ejecuciones de CI verificadas
- **`#52191264880`** (`r195-qa.yml`, `integration/gliax-r195-consolidated-20261228`, `16eab294`): **PASS** (todas las suites Node, Python y Playwright).
- **`#52377570444`** (`Empaquetar GLIAX Staging (solo ZIP)`, `ops/staging-package`, commit empaquetado `16eab294`): **PASS** — generó artefacto `dist-gliax-staging` ID `18084761458`.
- **`#52395528412`** (`r195-qa.yml`, `feat/gliax-mvp-rd01-fase0`, `0f7e80ef`): **PASS** en `5m 35s` (todas las suites Node incluyendo `@electric-sql/pglite`, `docx` y `jszip`, Python `unittest`, y 8 suites Playwright incluyendo `browser-gliax-v2-panel.py`).
- **Ampliación actual en `.github/workflows/r195-qa.yml`:** añade el paso `Browser - R19.5 visual pilots and private preview gallery` (`python tests/browser-gliax-r195-visual-pilots.py`) para verificar también en CI las 9 variantes visuales, la galería privada `?visualPreview=1` y el bloqueo *fail-closed* en producción/Staging normal.

---

## 5. Defectos identificados en la auditoría MVP-RD01 (evidencia en repositorio)

| ID | Área / Módulo | Defecto verificado | Gravedad | Estado actual | Evidencia en código |
| --- | --- | --- | :---: | --- | --- |
| **D01** | Portada V2 (`#home`) | `areas.slice(0,5)` sin `orderedAreas()` ocultaba áreas cognitivas en perfiles 10–18 (`primary`/`middle`/`teen`). | Crítica | **Corregido en Fase 0** (`0f7e80ef`) | `js/app.js` (`renderV2Panel`), `js/gliax-v2-panel.js:72` |
| **D02** | Botón «Elegir actividad» y etiqueta `division` | «Elegir actividad» y «Ver todas →» abrían `#training` (lista duplicada de áreas) y `division` pasaba de *Matemáticas* a *Divisiones*. | Alta | **Parcial:** etiqueta *Matemáticas* unificada en Fase 0; flujo de «Elegir actividad» **pendiente (Fase 1/2)** | `js/gliax-v2-panel.js:82,95`, `js/app.js` (`renderHomeLevels`, `switchSection`) |
| **D03** | VisualBoard R19.5 (`?visualPreview=1`) | Sin acceso visible en `#home`; oculto silenciosamente en 7 de 15 combinaciones `(edad, nivel)` y enterrado al final de 13+ botones en `executive`. | Alta | **Corregido en Fase 0** (`0f7e80ef`) vía galería privada `#visualReviewGallery` *fail-closed* | `index.html`, `js/app.js`, `js/gliax-r195-visual-model.js` |
| **D04** | Atención: *Búsqueda y secuencias* vs. *Busca y compara* | Solapamiento del 60 % (2 de los 10 ítems); al entrar en Atención, *Busca y compara* aparece marcado `aria-pressed="true"` mientras carga un banco distinto. | Alta | **Abierto (Fase 1)** | `js/app.js:1493-1507,1608-1615,1666-1673`, `supabase/functions/request-learning-content/index.ts:2843-2851` |
| **D05** | Simulaciones digitales | Sin representaciones visuales reconocibles; `app` convierte metadatos en citas fijas de mayo 2026; `message` inventa horas `09:10–09:20` en borradores; `form` desconectado de la corrección real; `search` falla si «oficial» no aparece en título; `clip`/`post`/`story` son texto estático. | Crítica | **Abierto (Fase 1)** | `js/activity-model.js:382-402`, `js/gliax-r193-digital.js:52-55,192,329-385,413-434`, `js/communication-content.js:184-209` |
| **D06** | *Adivina / Descubre la regla* | No permite probar hipótesis ni estímulos; «Comprobar mi idea» salta sin corregir directamente a transferencia; evaluación de un solo disparo; regla fija por nivel (`color` nunca es correcto). | Crítica | **Abierto (Fase 3)** | `js/gliax-r194-rule-discovery.js:38-169` |
| **D07** | *Descubre quién* | En N1 entrega todos los atributos positivos (trivial); N2–N3 cadenas mecánicas de negaciones; tarjetas genéricas «Tarjeta 1..N»; auto-envío `resolveLast` sin confirmación al quedar 1 tarjeta. | Alta | **Abierto (Fase 3)** | `js/cognitive-families.js:141-163`, `js/cognitive-renderer.js:112-124` |
| **D08** | Falsos negativos en respuestas abiertas | `digitalCompletion` no normaliza tildes/artículos/puntuación; `GliaxR192IN` exige frase exacta; `GliaxR193EditorialInquiry` (60 casos, sin botón «Ver alternativas») rechaza paráfrasis válidas; `IN193-01` usa regex cerrada; `La palabra que encaja` marca `unverifiable` para sinónimos válidos fuera de léxicos cortos. | Crítica | **Abierto (Fase 1)** | `js/app.js:2061-2074`, `js/gliax-r192-in.js:80-125`, `js/gliax-r193-editorial-inquiry.js:131-151`, `js/gliax-r193-editorial-executive.js:93-100`, `js/cognitive-families.js:20-139,319-355` |
| **D09** | Funciones ejecutivas: contradicciones, pistas y duplicidades | (a) `EC193-B2-02` es matemáticamente insatisfacible (única solución = conjunto vacío, prohibido por UI). (b) Restricciones artificiales sin sentido ecológico en fichas `PL193`/`EC193`. (c) Pista delatora en `AR`: `.r194-response-timer` solo se pinta en ensayos No-Go (`wait`). (d) Duplicación `CP` vs. `goal-change` (mismos `CP01–CP15`). (e) `Mira y actúa` roto en Staging (`setupExercise()` lo cancela cuando existe `AR`). (f) Concordancia rota en `gliax-r193-editorial-routing.js` (`"es un círculo y es roja"`). | Crítica | **Abierto (Fase 1 y Fase 2)** | `js/gliax-r193-editorial-logic-data.js:4-5`, `js/gliax-r193-editorial-plan-data.js:6-21`, `js/gliax-r192-practice.js:401-421`, `js/gliax-r192-goal-change.js:48-77`, `js/app.js:1501-1504,1617-1626`, `js/gliax-r193-editorial-routing.js:6,38-39` |
| **D10** | Maquetación y legibilidad de `#exercise` | Hasta 5 contenedores enmarcados antes del ejercicio y 13–17 botones en `executive`; colisiones entre 7 hojas CSS y estilos dinámicos `v16*`; bordes izquierdos decorativos redundantes. | Alta | **Abierto (Fase 2)** | `index.html:136-182`, `css/redesign-2026.css:175-202` |
| **D11** | Inconsistencia entre modos de fichas DOCX | (a) *Selección rápida* vs. *Ficha a la carta* generan DOCX con encabezados distintos. (b) `#printCognitive` omitía `{professional:true}` y dejaba en blanco `model.options` en *La palabra que encaja*. | Alta | **D11b corregido en Fase 0** (`0f7e80ef`); **D11a pendiente (Fase 2)** | `js/app.js` (`#printCognitive`), `js/worksheet-builder.js:238-256`, `js/docx.js:183-251` |
| **D12** | «Sesión aleatoria» dentro de un área | Desde `#cognitiveFamilyModes` salta a otras áreas del perfil en lugar de mezclar solo el área actual. | Media | **Abierto (Fase 2)** | `js/app.js:1484,1649-1657` |
| **D13** | Cuenta de prueba caducada en Staging | El control de suscripción en Edge bloquea pruebas autenticadas en Staging si el trial caducó (*«El periodo de prueba ha finalizado»*). | Media (QA) | **Abierto (Fase 4 / política QA Staging)** | Observado en revisión manual de Staging; sin excepción controlada aún. |

---

## 6. Decisiones aprobadas vs. propuestas pendientes de aprobación

### 6.1 Decisiones APROBADAS (vigentes — preservar siempre)
- Unificación de navegación y eliminación de accesos duplicados principales en Panel V2.
- Retirar de la interfaz infantil las etiquetas/menús «Práctica en memoria R19.2» **sin borrar registros ni datos del banco**.
- Estética 2D ilustrada del **Lote 4B** para los pilotos visuales (`Explora` 6–10, `Desafía` 10–12, `Resuelve` 13–18), con eliminación de la línea vertical decorativa en los títulos de actividad (`border-left: 0`).
- **Progresión cognitiva diferenciada del Lote 4C** (9 variantes calibradas sin forzar franjas no adecuadas, sin presión temporal ni construcciones geométricas complejas), manteniendo todas las variantes estrictamente en `validationStatus: 'draft'`, `visualPreviewOnly: true` y **sin persistencia de resultados personales**.
- **Fase 0 de MVP-RD01:** galería privada `?visualPreview=1` (*fail-closed*), áreas cognitivas visibles en portada V2 para todas las edades (6–18), etiqueta unificada «Matemáticas», corrección `{professional: true}` en `#printCognitive`, e incorporación de `tests/browser-gliax-r195-visual-pilots.py` en `r195-qa.yml`.
- Priorizar calidad pedagógica, claridad y reutilización sobre añadir ejercicios nuevos o nuevas herramientas/servicios externos.
- Prohibición de activar PL13 (R7.1) y de tocar `main`, `desarrollo`, producción, Stripe o Supabase sin autorización expresa.

### 6.2 Propuestas PENDIENTES de aprobación expresa (NO implementar sin orden explícita)
- **Fase 1 (ocultación temporal de ítems):** confirmación editorial de ocultar del catálogo visible `EC193-B2-02` (insatisfacible), fichas `PL193`/`EC193` con restricciones artificiales y los formatos defectuosos de *Simulaciones digitales* (`app`, `message`, `form`, `clip`), preservando sus IDs en el banco.
- **Fase 1 (Atención y respuestas abiertas):** fusión de *Busca y compara* dentro de *Búsqueda y secuencias* (o pools disjuntos), normalización de `digitalCompletion`, sustitución/ajuste de `GliaxR193EditorialInquiry` (tarjetas sin spoiler vs. validación tolerante con alternativas) y corrección del temporizador No-Go en `AR`.
- **Fase 2 (reorganización de Funciones Ejecutivas en 5 familias candidatas):**
  1. *Organiza y planifica* (`planning`, `constraints`, futuros `ObjectBoard` y `RouteBoard A`)
  2. *Descubre y cambia la regla* (`ruleDiscovery`, `AR`, `Movimiento y pausa` / `Escucha y actúa`, retirando el botón roto `Mira y actúa`)
  3. *Investiga y deduce* (`deduction`, `IN`, `documents`)
  4. *Adáptate al cambio* (fusión `CP` + `goal-change`, futuros `RouteBoard C` y `TryAndRevise`; nota propuesta: ubicar `RouteBoard B` en *Memoria*)
  5. *Decide y comprueba* (`supervision`; *Simulaciones digitales* solo tras reconstrucción)
- **Fase 2 (UX y fichas):** comportamiento definitivo del botón *«Elegir actividad»*, simplificación de cajas de `#exercise` / limpieza `v16*` y unificación visual de *Selección rápida* vs. *Ficha a la carta*.
- **Fase 3 (rediseño cognitivo):** nuevo flujo con prueba real de hipótesis para *Descubre la regla* (incluyendo regla `color`) y rediseño visual/pedagógico de *Descubre quién* (sin auto-envío `resolveLast`).
- **Fase 4 (pilotos 4C y QA Staging):** validación editorial formal para promocionar o mantener en `draft` cualquiera de las 9 variantes visuales, diseño de contrato de persistencia/RLS si se aprueban, y política de cuenta QA no caducada exclusiva para Staging.
- **Despliegue de Fase 0 en Staging:** requerirá autorización expresa para actualizar `ops/staging-package`, aprobar la ejecución del entorno `staging` en GitHub y publicar manualmente el ZIP en `gliax-staging`.

---

## 7. Restricciones de seguridad, protección de datos y despliegue

1. **Ramas y entornos protegidos:** nunca modificar `main`, `desarrollo`, `release/gliax-mvp-enero-2027-candidate`, `integration/gliax-r195-consolidated-20261228`, `ops/staging-package`, Supabase producción (`duvdwsbzrivtxgeqvsln`), Cloudflare producción (`learning-hub-5n9` / `gliax.app`) ni facturación/Stripe sin autorización explícita.
2. **Privacidad de menores y datos reales:** nunca cometer ni registrar claves, tokens, correos reales ni datos de alumnos/pacientes. Usar exclusivamente perfiles y fixtures sintéticos en pruebas. No debilitar Auth, `verify_jwt`, RLS, CSP ni controles de aislamiento para hacer pasar una prueba.
3. **Aislamiento de pilotos `draft`:** `GliaxR195VisualModel.enabled(window)` debe permanecer estrictamente *fail-closed* (nunca activo en `gliax.app` ni sin `?visualPreview=1` en Staging). Cero escrituras en `learner_results`, `content_seen` u otras tablas desde los pilotos `draft`.
4. **Integridad del banco editorial:** no borrar casos ni cambiar `caseId` históricos; cuando se retire temporalmente una actividad del catálogo visible, conservar su registro y trazabilidad.
5. **Despliegues y CI:** antes de cualquier `git push`, comprobar qué workflows se disparan y verificar que ninguno despliega a Staging o producción. `r195-qa.yml` debe conservar `permissions: contents: read` y cero pasos de despliegue.

---

## 8. Procedimiento reproducible para retomar el trabajo y verificar el estado

Antes de modificar cualquier archivo en una nueva sesión, ejecutar en modo lectura:

```bash
# 1. Confirmar rama, commit exacto, árbol limpio y remotos
git status --short
git rev-parse --abbrev-ref HEAD
git log -n 3 --oneline
git ls-remote --heads origin feat/gliax-mvp-rd01-fase0 main desarrollo integration/gliax-r195-consolidated-20261228 release/gliax-mvp-enero-2027-candidate ops/staging-package

# 2. Pruebas Node dirigidas (rápidas, sin dependencias npm externas)
node --test tests/gliax-r195-visual-pilots.test.js tests/gliax-ux-editorial-recovery.test.js tests/gliax-v2-panel.test.js tests/redesign-2026.test.js tests/gliax-mvp-candidate.test.js

# 3. Pruebas Python unittest
python3 -m unittest tests/test_beta_web.py tests/test_deployment.py

# 4. Prueba Chromium de los 9 pilotos visuales, galería ?visualPreview=1 y fail-closed
#    (si usas Chrome del sistema, añade CHROMIUM_EXECUTABLE=/usr/bin/google-chrome)
python3 tests/browser-gliax-r195-visual-pilots.py
```

### Notas sobre entornos offline vs. CI
- Si el entorno local no tiene `node_modules/` ni acceso a `registry.npmjs.org`, las 5 suites Node que requieren `@electric-sql/pglite`, `docx` o `jszip` (`billing-integrity.test.js`, `privacy-database.test.js`, `reconstruction-dg.test.js`, `reconstruction-h.test.js`, `worksheet.test.js`) y `tests/browser-gliax-v2-panel.py` (que invoca `npm ci` desde `tools/review-preview.py`) deben verificarse en GitHub Actions mediante el workflow aislado:

```bash
# Solo tras contar con autorización expresa para subir la rama y lanzar CI:
gh workflow run r195-qa.yml --repo massegu/learning-hub --ref feat/gliax-mvp-rd01-fase0
gh run list --repo massegu/learning-hub --workflow r195-qa.yml --branch feat/gliax-mvp-rd01-fase0 --limit 3
```

---

## 9. Próximas tareas priorizadas (todas pendientes de autorización expresa)

1. **Decisión sobre publicación intermedia en Staging (opcional):** si la propietaria desea revisar la galería `?visualPreview=1` y las mejoras de Fase 0 en `https://gliax-staging.pages.dev/`, autorizar el empaquetado de `feat/gliax-mvp-rd01-fase0` vía `ops/staging-package` y su publicación manual en `gliax-staging`.
2. **Autorizar e implementar Fase 1 (saneamiento crítico en rama local dedicada):**
   - Corregir el giveaway del temporizador No-Go en `AR` (`js/gliax-r192-practice.js`).
   - Corregir falsos negativos en `digitalCompletion` (`js/app.js`) y definir la corrección de `IN` / `GliaxR193EditorialInquiry` (sin rechazar paráfrasis válidas ni desvelar recuento de respuestas).
   - Ocultar temporalmente `EC193-B2-02` (insatisfacible) y las simulaciones digitales rotas (`app`/`message`/`form`/`clip`) preservando sus IDs en el banco.
   - Resolver la duplicidad *Busca y compara* vs. *Búsqueda y secuencias*, el estado `aria-pressed` inicial en *Atención* y el fallo de *Mira y actúa* en Staging.
   - Mantener paridad entre cliente y Edge si se tocan módulos compartidos (`cognitive-families`).
3. **Autorizar e implementar Fase 2 (5 familias en Funciones Ejecutivas + limpieza visual `#exercise` + unificación DOCX):**
   - Consolidar *Funciones ejecutivas* en las 5 familias aprobadas, fusionar `CP` + `goal-change`, ajustar «Sesión aleatoria» y «Elegir actividad», retirar cajas redundantes/colisiones `v16*` y unificar el formato visual de las dos rutas de fichas DOCX.
4. **Autorizar e implementar Fase 3 (rediseño cognitivo de *Descubre la regla* y *Descubre quién*)** y **Fase 4 (validación pedagógica formal de los 9 pilotos visuales 4C y política QA en Staging)**.
