# GLIAX V2 · Especificación de implementación: Panel profesional
**Versión:** 1.0, 2 de diciembre de 2026  
**Estado:** especificación preparada; **dirección visual aprobada**, implementación y validación pendientes.  
**Repositorio:** `massegu/learning-hub`  
**Referencia visual:** maqueta final del panel profesional GLIAX V2 aprobada en la conversación de diseño, con dos columnas principales y banda inferior horizontal.  
**Rama base para futura implementación:** `integration/gliax-r195-concurrency-20261128`, al commit efectivo verificado en el momento de crear la rama. No tomar automáticamente `main` ni `desarrollo`.  
**Rama de especificación:** `docs/gliax-v2-diseno-referencia-20261202`.  
**No es una orden de desplegar ni fusionar.**

## 1. Objetivo
Convertir la maqueta aprobada en un dashboard **funcional, responsivo y accesible** que utiliza exclusivamente capacidades reales de GLIAX. El panel tiene dos columnas principales: (A) acciones, perfiles y acceso a áreas; (B) actividad reciente y preparación/continuidad de sesiones. Bajo ambas, una banda **horizontal** de Progreso y Recursos, sin «Novedades». Sidebar azul noche y acento fucsia moderado. Sin clichés de plantillas de IA (repetición de tarjetas, sombras indiscriminadas, fondos decorativos).

## 2. Estado actual verificado en código
- `index.html`: `#appShell`, `#navMenu`, `#profileSelect`, `#home`, `#homeAreaLanding`, `#prepareSessionHomeBtn`, `#homeProgressSummary`, `#sessionBuilder`, `#progress`, `#homework`; las vistas ya dependen de la sesión autenticada.
- `js/app.js` `loadWorkspace`, `renderProfiles`, `activateProfile`, `buildNavigation`, `switchSection`, `renderHomeAreaLanding`, `buildSessionBuilder` y `renderProgress`.
- Navegación existente: **Inicio, Entrenar, Fichas y Progreso**. No añadir «Perfiles» o «Recursos» como rutas falsas; «Perfiles» puede abrir un panel real apoyado en `#profileSelect` y `#newProfileBtn`, o quedar como acceso contextual (no requiere una quinta sección persistente).
- `#sessionBuilder` permite elegir áreas, número de actividades y **crear y empezar inmediatamente**; no se verificó un sistema de guardar citas/agendas futuras. No mostrar calendario con fechas/horarios inventados.
- `js/progress-report.js` y `js/progress-dashboard.js` generan información de **perfil** y medidas comparables bajo sus restricciones, no una medida «evolución media de todos los perfiles»; no publicar «+12%» o cifras simuladas.
- `js/app.js` almacena el perfil activo y valida pertenencia a la cuenta antes de activarlo. Preservar selección, sesión independiente, estados de guardado y permisos.
- CSS actual en `styles.css`, `age-designs.css`, `ui-refresh.css`, `redesign-2026.css`, `gliax-theme.css`. La rama previa `feat/gliax-design-system-a-20261202` **no** es la versión V2 aprobada; no mezclarla íntegramente.

## 3. Requisitos y criterios de aceptación
| ID | Requisito | Comportamiento observable y aceptación |
|---|---|---|
| PNL-01 | Estructura desktop | A partir de 1180px, sidebar + dos columnas principales; debajo banda horizontal de dos bloques (Progreso / Recursos solo con destino real). No tercera columna. |
| PNL-02 | Tablet y móvil | 768–1179px: disposición adaptativa sin scroll horizontal. A 390px: una sola columna, sidebar plegable y botón Menú accesible; banda inferior apilada; controles sin cortes. |
| PNL-03 | Acción principal | «Iniciar entrenamiento» activa un recorrido existente: abre selección del área para **perfil activo**, o sesión existente definida; nunca inicia automáticamente una actividad distinta de la elegida. Sin duplicación funcional. |
| PNL-04 | Acciones secundarias | «Crear perfil» usa el flujo actual validado; «Preparar sesión» enlaza a `#sessionBuilder`; «Generar ficha» a `#homework`. Conservar reglas de privacidad y cuotas. |
| PNL-05 | Perfiles | Mostrar una selección acotada de perfiles propios por **código + franja**; botón «Ver todos» ofrece acceso a todos los perfiles existentes con selector utilizable, sin inventar perfiles. Cambio de perfil actualiza dashboard, historial y opciones y no mezcla datos entre cuentas. |
| PNL-06 | Avatares genéricos | Perfiles 6–7 y 8–10: biblioteca pequeña de **ilustraciones locales genéricas**, sin foto ni nombre ni identificadores personales. 10–12: ilustración opcional con estilo transición; 13–18: símbolo abstracto inicial/código. Asignación estable y determinista por ID pseudónimo sin añadir un campo sensible ni una tabla nueva. Avatares son ilustraciones de interfaz y no rasgos inferidos del sujeto; alternativa de solo código. |
| PNL-07 | Actividad reciente | Mostrar **solo** intentos/actividades ya confirmados para el perfil propio. Filtrado según el contrato existente y fechas reales; caso vacío «Todavía no hay actividad registrada». Evitar persistir nuevos datos o presentar simulaciones como realizadas. |
| PNL-08 | Zona de sesiones | Sustituir «Sesiones planificadas» del concepto por **«Preparar una sesión»** y, solo si existe una sesión en curso legítima recuperable, mostrar acción de continuidad conforme al estado real. No mostrar agenda/fechas ni botón «Ver agenda» sin persistencia real. |
| PNL-09 | Banda inferior | «Progreso del perfil» enlaza a `#progress`. Etiqueta «Progreso global» y gráficas agregadas solo cuando exista una agregación semánticamente válida, autorizada y contrastada; de lo contrario no usarla. «Recursos» solo enlaza a contenido real inventariado o se oculta temporalmente; no CTA sin destino. «Novedades» oculta. |
| PNL-10 | Áreas | Acceso compacto a las áreas **efectivamente disponibles** para el perfil y nivel, preservando IDs `subject` y modalidades; no mostrar exactamente cinco áreas si la franja tiene más/menos: usar conjunto visible + «Ver todas» para `#training`. |
| PNL-11 | Jerarquía y estética | Sidebar azul noche, fucsia para **una acción primaria dominante** por pantalla; blanco y superficies neutras. Iconos de área coherentes, sin exceso de fondos coloreados. Evitar decoración en el contenido cognitivo. Las curvas de marca deben ser discretas y no simular información. |
| PNL-12 | Accesibilidad | Teclado, foco visible, labels, colores con contraste WCAG AA, botones >=44px, zoom 200%, `prefers-reduced-motion`; `aria-current`/estados de selección verificables. |
| PNL-13 | Preservación funcional | No cambiar generación, corrección, dificultad, política de pistas, antirrepetición R19.5, Auth/RLS, billing, perfiles históricos, historial ni exportaciones. `main`, `desarrollo` y producción intactos. |
| PNL-14 | Estados de error | Si faltan datos/historial, mostrar estado vacío honesto; si hay error de lectura, no convertirlo en «cero resultados» sin explicarlo; permitir reintentar donde proceda. |
| PNL-15 | Seguridad de presentación | Escapar texto dinámico en HTML/DOM; no exponer datos de otros perfiles/cuentas ni fotografías reales. No ocultar información clínica solo mediante CSS. |

## 4. Contratos y arquitectura de implementación
- El componente Dashboard debe **consumir el estado existente**: `profile`, `profiles`, `state` y módulos de progreso. No realizar consultas paralelas independientes en cada tarjeta ni duplicar lógica de perfiles o navegación.
- Reutilizar `renderProfiles`, `activateProfile`, `switchSection`, `renderHomeAreaLanding` y `buildSessionBuilder`; extraer renderizado de dashboard a un módulo específico únicamente si mejora la testabilidad y no exige reescribir `js/app.js` completo.
- No introducir React, Tailwind ni TypeScript como requisito de este paquete. Se permiten CSS y JS nativos actuales; una futura migración tecnológica debe justificarse por separado.
- Render de listas: entradas confirmadas, con IDs estables para eventos y selectores. Escapar valores externos; los nombres de perfil son códigos, aun así deben escaparse.
- Los avatares se resuelven desde una biblioteca versionada de SVGs simples y originales. El algoritmo estable no deduce género, raza ni otros atributos del menor; mejor perfiles ilustrados variados sin inferencias identitarias. Evitar enlaces externos de imágenes y SVG incrustado sin sanitizar.
- Controles de sesión independientes: si `profile._sessionOnly`, evitar prometer guardado de resultados y respetar los mensajes/confirmaciones existentes.

## 5. Rutas funcionales de la maqueta
| Elemento conceptual | Destino REAL / decisión |
|---|---|
| «Iniciar sesión de entrenamiento» | Entrenar / selección de área, o «Preparar sesión» existente. Nada de agenda nueva. |
| «Crear perfil» | `#newProfileBtn` / formulario `#profileGate` actual |
| «Planificar sesión» | `#sessionBuilder`, cambiando solo la redacción a «Preparar sesión» |
| «Generar ficha» | `#homework` |
| «Mis perfiles» / «Ver todos» | Perfiles de la cuenta actual + selector existente |
| «Actividad reciente» | Historial confirmado del perfil actual, con estado vacío |
| «Sesiones planificadas» | **No implementar** mientras no exista planificación guardada; sustituir por acceso a preparar sesión |
| «Progreso global» con +12% | **No implementar**; usar enlace a progreso del perfil |
| «Recursos» | **No activar hasta verificar módulo y contenido reales** |
| «Novedades» | **Oculto** hasta existir contenido editorial/comercial real |
| Campana de notificaciones | **No activar** hasta que exista servicio legítimo; puede omitirse |
| Avatares | Ilustraciones genéricas locales, códigos siempre visibles |

## 6. Paquete de trabajo propuesto
**Ciclo 1 — Frontend del panel (sin backend):**
1. Crear rama `feat/gliax-v2-panel-profesional-20261202` desde SHA exacto de integración R19.5, sin tocar las ramas activas de otros agentes.
2. Nuevo render del panel, sin alterar los IDs de vistas ni rutas. Componentes sugeridos: `ProfessionalHome`, `ProfileTiles`, `RecentActivity`, `TrainingAreas`, `DashboardFooter` y `AgeAvatar` (nombres indicativos, no obligación de framework).
3. Estilos nuevos acotados, sin reescribir selectores globales ni añadir innumerables `!important`. Mantener posibilidad de revertir la nueva hoja + estructura.
4. Pruebas Node y Playwright, contraste, screenshots desktop 1440 / tablet 768 / móvil 390; al menos perfiles sintéticos `early`, `junior`, `teen`, estados vacío, cuenta con varios perfiles y sesión independiente.
5. Presentar resultados visuales antes de PR, merge o despliegue. Realizar correcciones en la misma rama.

**Ciclo 2 — Integración posterior:** revisión visual explícita y QA verde, PR a `integration/gliax-r195-concurrency-20261128`, **no merge** sin autorización específica, con despliegue a Staging posterior y separado.

## 7. Casos de prueba / matriz de validación
| ID | Frontera | Expectativa |
|---|---|---|
| V2-01 | Browser 1440x900 | Dos columnas principales, banda inferior horizontal, sin Novedades ni tercera columna |
| V2-02 | Browser 768x1024 | Contenido en orden lógico, sin superposición ni scroll horizontal |
| V2-03 | Browser 390x844 | Menú accesible y una columna; CTAs y listas operables con teclado |
| V2-04 | 6–7 y 8–10 | Avatares genéricos locales, código visible, ilustraciones distintas sin deducir identidad |
| V2-05 | 16–18 | Indicador abstracto sobrio; sin dibujos infantiles |
| V2-06 | Cambio de perfil | Actualiza edad, áreas, historial y selección, sin datos residuales del anterior |
| V2-07 | Sin historial | Mensaje explícito, sin fecha/dato/porcentaje ficticio |
| V2-08 | Actividad confirmada | Se muestra solo la actividad verdadera del perfil; jamás un resultado pendiente/no guardado como confirmado |
| V2-09 | Acciones | Crear perfil / entrenar / preparar sesión / generar ficha funcionan con las rutas actuales |
| V2-10 | Sesión independiente | No promete persistencia y no mezclan actividades entre perfiles |
| V2-11 | QA R19.5 | Toda la batería previa verde; `r195AntiRepetition` permanece opt-in |
| V2-12 | Visual | Capturas tomadas después del render completo; comparación con maqueta y revisión manual de antiplantilla |
| V2-13 | Negativos | Novedades, campana, agenda y recursos ficticios no aparecen activos |
| V2-14 | Seguridad | Sin nuevas consultas cross-account, imágenes externas, keys ni datos de menores |
| V2-15 | Zoom 200% y reduce-motion | Controles y navegación utilizables, sin pérdida de contenido |

## 8. Riesgos y límites
- **Riesgo alto:** el dashboard del concepto incluye agenda, progreso medio y perfiles con avatares que aún no son funciones reales; no desarrollarlos de forma improvisada.
- **Riesgo medio:** `js/app.js` concentra navegación, selección y actividades; minimizar cambios, sin reescritura integral.
- **Riesgo medio:** varias capas CSS con precedencia compleja; construir styles específicos y revisar capturas, no afirmar aceptación por CI verde.
- **Riesgo alto:** perfiles 6–7 y 8–10 son códigos pseudónimos, no nombres; no recopilar fotografías ni diagnósticos.
- **Riesgo medio:** rama de Design System A tiene cambios técnicos preliminares, pero visualmente no fue aprobada; cherry-pick solo líneas revisadas y útiles.
- **No objetivo:** crear backend de agenda, métricas agregadas nuevas, almacenamiento de avatares, sistema de notificaciones, módulo nuevo de recursos ni reestructurar el banco editorial.

## 9. Stop conditions / rollback
Detener si se detecta necesidad de alterar migraciones de datos, permisos, RLS, cuotas, pagos, Auth, familias cognitivas o API de R19.5, o si no se puede distinguir datos reales de estimaciones. Requiere decisión específica antes de ampliar alcance.
Rollback: revertir commits exclusivos de presentación y restaurar el render anterior del panel; guardar capturas del antes/después. No desplegar ni fusionar automáticamente.

## 10. Evidencia y entregables
- Informe breve «maqueta → elemento real», diff con rutas y SHA, tests efectivamente ejecutados, capturas comparadas y hallazgos visuales.
- Si se ejecuta en Codex u otro agente: un único paquete, sin subagentes paralelos; no gastar cuota en propuestas visuales ya aprobadas.
- Las pruebas de navegador y CI no constituyen aprobación pedagógica de ejercicios ni autorización de producción.

## Prompt listo para Codex / OpenCode
«Implementa el Panel profesional GLIAX V2 **exclusivamente** siguiendo `docs/gliax/design-system/GLIAX_V2_PANEL_PROFESIONAL_IMPLEMENTACION_20261202.md`, cuya dirección visual está aprobada. Revisa primero `AGENTS.md`, las skills de GLIAX y frontend del repo, y la rama `integration/gliax-r195-concurrency-20261128`. Crea la rama aislada indicada desde el commit actual verificado. No modifiques lógica cognitiva, Supabase, pagos, producción, `main`, `desarrollo` ni la bandera de R19.5. Implementa un dashboard auténtico y responsive; descarta agenda, porcentaje global, campana y módulos ficticios; conserva perfiles por código y avatares locales genéricos para 6–10 años. Ejecuta las pruebas especificadas, adjunta capturas de 1440/768/390 px y reporta commit, pruebas y diferencias con la maqueta. No hagas PR, merge ni despliegue sin autorización».  
