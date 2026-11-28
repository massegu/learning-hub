# GLIAX R19.5 — Corrección de selección autenticada y pruebas (2026-11-28)

**Rama:** `integration/gliax-r195-concurrency-20261128`. **Flag R19.5 desactivado.** No liberar en producción.

## Defecto corregido
En `js/gliax-r192-practice.js` había una alternativa silenciosa al selector anterior si R19.5 estaba habilitado pero faltaban `profileId`, `userId` o cliente API. El resultado podía permitir ejercicios sin historial R19.5 en lugar de bloquear el acceso.

La selección ahora falla expresamente cuando falta el contexto autenticado. La práctica independiente conserva el selector R19.2 y no persiste observaciones. Las elecciones de edad y nivel del profesional siguen inalteradas.

## Evidencia ejecutada
Se evaluó el **mismo archivo JavaScript recuperado de GitHub**, blob SHA `89338e4569265deb31fe3caec8fd5d5c8ceafc51`, con un entorno de dependencias aisladas:
- **PASS:** R19.5 activo sin contexto de perfil/usuario rechaza la selección.
- **PASS:** sesión independiente utiliza el selector anterior.
- **PASS:** sesión con contexto autenticado obtiene el caso sin alterar el nivel.

Las pruebas repetibles están en `tests/gliax-r195-practice-gating.test.js`, añadido a la rama y cubierto por `npm test` del workflow de QA. **No se ha podido ejecutar ni verificar el resultado del workflow remoto completo en esta conversación.**

## Estado de ejecución completa
El contenedor local tiene Node 22.16, Python y Chromium, pero no puede resolver el host de GitHub para clonar el repositorio completo; la acción conectada de GitHub sí permite revisar archivos y guardar commits. Por eso las pruebas del archivo aislado sí son reales, pero las 147+ pruebas y E2E Chromium del checkout completo siguen **NO VERIFICADAS**.

La fuente de recuperación de R19.4 es `backup/gliax-r194-pre-r195-20261128`. No forzar ni sobrescribir esa rama. Revisión final de diff y status antes de todo merge.

## Siguiente puerta de liberación
Obtener un checkout real de la rama para ejecutar `npm ci --ignore-scripts && npm test` y `python tests/browser-gliax-r195-integration.py`; revisar logs del workflow; después ejecutar el flujo en Staging alojado con cuentas sintéticas y sin activar en producción.
