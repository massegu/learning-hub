# GLIAX V2 · Referencia visual y contrato editorial
**Estado:** dirección visual de referencia elegida por la responsable del producto el 2 de diciembre de 2026. **No** es implementación aprobada ni banco editorial final.
**Fuente visual:** segunda de las tres iteraciones conceptuales creadas en la conversación de diseño GLIAX V2 del 2 de diciembre de 2026 («Iteración 2 · Concept Board»).
**Proyecto/repo:** `massegu/learning-hub`; base de documentación `integration/gliax-r195-concurrency-20261128`.
**Alcance:** guía de producto y UX/UI; **sin cambios en CSS, JS, backend, catálogo, configuración o despliegue**.

## 1. Qué está aprobado como dirección visual
- El espacio **profesional** es sobrio, eficiente y reconocible: navegación azul noche, superficies claras, tipografía con jerarquía, fucsia reservado a una acción principal por contexto, sin acumulación de tarjetas coloreadas.
- **6–7 y 8–10 años:** presentación más viva y eminentemente visual, con ilustraciones funcionales e iconos adaptados a la edad; claridad sin decoraciones que desvíen la atención. **No** incorporar mascotas, vegetación o fondos narrativos si no ayudan al ejercicio.
- **13–15 y 16–18 años:** presentación más madura, densa cuando lo exija el reto, sin infantilizar. En 10–12 se empleará una transición gradual.
- El color amarillo sirve para señalización puntual; el fucsia para identidad/acciones. Colores con valor cognitivo (clasificación de estímulos, feedback, reglas) **no** deben heredarse de los tokens de marca.
- Motivo gráfico de identidad: curvas cerebrales y pequeños nodos, discretos y fuera del estímulo.
- Prohibido el aspecto de plantilla de IA: tarjetas intercambiables, fondos con degradados gratuitos, iconografía stock incoherente, sombras estándar repetidas, adornos sin propósito, enormes cabeceras vacías.

## 2. Tres pantallas canónicas de diseño
### A · Panel profesional
- Navegación estable: Inicio, Perfiles, Entrenamiento, Progreso y Recursos, conforme a funcionalidad realmente disponible.
- Una acción principal: «Iniciar entrenamiento» (o el rótulo funcional actualmente respaldado); acceso visible a perfil activo y continuidad de sesión.
- Perfiles **por código**, nunca por nombres, diagnósticos ni avatares de menores reales. Las caras dibujadas en la maqueta son únicamente *placeholders conceptuales* y **no deben implementarse como representación de pacientes**.
- No inventar métricas porcentuales por área ni afirmar evolución a partir de ejercicios incompatibles. Respetar la comparabilidad de métricas por familia, dificultad, revisión y criterio de puntuación.
- Los controles de dificultad y selección de edad pertenecen al **profesional**, no al niño.

### B · Actividad visual 6–7
- Conservar legibilidad, pictogramas pertinentes y secuenciación «Mira → Responde → Sigue» cuando esa sea la mecánica aprobada.
- **Asociaciones:** cuando se presenten parejas, la flecha izquierda→derecha puede señalar la relación; la consigna debe explicar que hay que observar/recordar parejas, sin adelantar la respuesta. Tras la fase «Mira», no deben persistir pistas visuales si invalidan el recuerdo que se pretende practicar.
- La maqueta de objeto→objeto (oso→cama, libro→mochila, etc.) **NO constituye una actividad editorial aprobada**. Las parejas, distractores, tiempos, respuestas y retroalimentación solo podrán proceder de un caso editorial validado.
- Un solo foco de atención por paso. Ninguna mascota ni vegetación permanente dentro del área de estímulo. Evitar flechas u otras ayudas si resuelven la tarea en lugar de explicar el formato.
- La audición, los pictogramas, el tamaño táctil y el apoyo verbal se evalúan caso a caso sin alterar el constructo.

### C · Actividad 16–18
- Diseñar con espacio visual suficiente, sin estética infantil, sosteniendo hipótesis complejas y controles legibles.
- La retícula geométrica de la Iteración 2 es una **referencia estética y compositiva, no un ejercicio validado**. No presupone secuencia, solución ni mecanismo.
- Para «Adivina la regla» es obligatorio preservar el contrato **`inductive_hypothesis_testing`** de `js/gliax-r194-rule-discovery.js`: observar ejemplos positivos y negativos, comparar hipótesis, permitir evidencia adicional y contrastar la regla con transferencia. El título, la consigna y las ayudas **no revelan la regla** antes de la inferencia.
- «Actúa con reglas» es una mecánica distinta: aplicar/cambiar reglas e inhibir la respuesta según corresponda. En niveles y ensayos de espera, no mostrar una ayuda temporal universal que revele la respuesta. Conservar las decisiones aprobadas de R19.5.
- Para un ejercicio de planificación o restricciones, utilizar únicamente IDs/casos y metadatos editoriales aprobados, no reutilizar la retícula por conveniencia estética.

## 3. Contrato contenido ↔ interfaz (obligatorio)
Antes de convertir una pantalla conceptual en código, registrar para cada ejercicio:
`editorial_source`, `editorial_version`, `family_id`, `exercise_id`, `age_band`, `professional_level`, `cognitive_mechanism`, `stimulus_format`, `interaction`, `valid_responses`, `feedback`, `hint_policy`, `timing_policy`, `status`.
Estados admitidos en la documentación: **concepto visual / borrador editorial / revisado editorialmente / aprobado pedagógicamente / implementado / validado en Staging / publicado**. No saltarse estados ni confundir una captura con una prueba cognitiva.
- Mantener IDs y contratos actuales; no redefinir correctores por razones de diseño.
- El diseño puede mejorar el **formato** y la **comprensión de la interfaz**, pero no cambiar sin autorización la operación mental, la dificultad, el número de ejemplos, el criterio de corrección, la puntuación o la política de pistas.
- La ayuda visual enseña *cómo utilizar el componente*; no debe revelar *qué respuesta es correcta*.
- Permitir todas las respuestas válidas, con estado «no verificable» si corresponde en respuestas abiertas, sin penalizar automáticamente lo desconocido.
- No interpretar resultados como diagnóstico ni eficacia terapéutica.

## 4. Coordinación con la expansión editorial de R19.5
**Decisiones registradas y límites al 2 de diciembre de 2026** (derivadas de trabajo editorial en otra conversación; **no equivalen a artefactos publicados y verificados en GitHub**):
- Planificación R2: inventario editorial de **225 IDs** (15 por edad/nivel), con revisiones de nivel 3 para admitir órdenes alternativos válidos; pendientes validación individual, recursos visuales y Staging. Viñetas/secuencias solo si requieren **construir un plan**, no simplemente ordenar instrucciones.
- Resolución con restricciones R2: **225 IDs**, distribuidos en cinco mecánicas (selección, asignación, rutas, horarios y distribución), 45 por mecánica. Pendientes revisión de naturalidad, gradación, ilustraciones y Staging. El recuento no certifica diversidad cognitiva.
- Los prototipos `RouteBoard (J2-04)`, `ObjectBoard (J1-13)` y `TryAndRevise (J1-07)` requieren preservar condiciones cognitivas y múltiples soluciones válidas cuando corresponda; comprobar su estado y versión exactos **antes** de hacer maquetas de fidelidad alta.
- La auditoría editorial está en evolución. Solicitar o recuperar su **manifiesto de casos aprobado** para elegir un ejercicio concreto por franja. Sin manifiesto, solo usar una maqueta de **estructura de interfaz**, sin ejemplos cognitivos que aparenten estar validados.
- No mantener un segundo catálogo editorial paralelo en el design system ni copiar datos no aprobados al frontend.

## 5. Componentes que sí pueden especificarse sin inventar ejercicios
1. Cabecera y navegación de profesional, con estado de perfil sin datos identificativos.
2. Selector de perfil sintético y estado de sesión; configuración de nivel exclusiva del profesional.
3. Contenedor de actividad con zonas de consigna, estímulo, respuesta, feedback y accesibilidad.
4. Patrón de pasos «Mira / Responde / Sigue» **solo** para familias donde esté validado.
5. Conjunto de botones profesionales: primario, secundario, peligro, deshabilitado y foco.
6. Estados de carga, error y reintento sin ocultar fallos de backend.
7. Variantes visuales por franja que no cambian la semántica del estímulo.

## 6. Criterios de aceptación para maquetas y posterior integración
- Revisar primero **tres maquetas individuales**: panel profesional, ejemplo 6–7 y ejemplo 16–18, a 1440 y 390 px.
- La revisión visual debe identificar patrones específicos de GLIAX y descartar explícitamente elementos con estética genérica o distractora.
- Todo estímulo visible debe enlazarse a un caso/editorial versionado o marcarse de forma inequívoca como *estructura sin actividad validada*.
- Un profesional/editor debe verificar constructo, pistas, errores y alternativas correctas; una imagen bonita o un CI verde no bastan.
- Navegación por teclado, foco perceptible, lector de pantalla, contraste AA, controles táctiles >=44 px y movimiento reducido.
- Capturas **con la actividad totalmente renderizada**, no durante «Cargando reto…». Comparar por edades y resoluciones.
- Pruebas de regresión Node/Playwright y verificación real en Staging antes de fusionar o desplegar.
- Aislar cambios de presentación frente a cambios editoriales y de R19.5. No tocar `main`, `desarrollo`, producción, facturación ni activar globalmente R19.5 sin autorización.

## 7. Decisiones de versionado y trabajo pendiente
- **Aprobado como orientación visual:** Iteración 2 del tablero GLIAX V2 y las restricciones estéticas/pedagógicas anteriores.
- **No aprobados como componentes finales:** métricas ilustrativas, iconografía no verificada, ejemplos de animales/objetos o retículas inventadas, transiciones de dificultad inferidas automáticamente.
- **Paquete A anterior:** `feat/gliax-design-system-a-20261202` sigue aislado; prueba técnica #40 verde, pero revisión visual juzgada insuficiente. No fusionarlo por el mero hecho de pasar CI.
- **Siguiente paso:** obtener el manifiesto de casos editoriales efectivamente aprobados; escoger una actividad auténtica para 6–7 y otra para 16–18; diseñar tres pantallas de fidelidad alta sobre ese contenido; revisión UX y editorial antes de código.
- **Rollback:** este documento no modifica runtime. Cambiar o reemplazar la dirección visual requiere nueva revisión explícita, no cambios silenciosos en CSS.
