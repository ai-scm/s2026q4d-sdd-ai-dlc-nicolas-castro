# Implementation Plan: Registro y Feedback de Taller

**Branch**: `001-registro-feedback-taller` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Aplicación web mínima con tres páginas (inicio, registro, feedback) y dos endpoints JSON que
validan en servidor y agregan una fila a su CSV correspondiente. Node.js nativo sin
dependencias, frontend en JS vanilla, CSV solo-append en `data/` excluido de git. Sin login,
sin edición/borrado, sin vistas de resultados y sin relación entre feedback y asistente.

## Technical Context

**Language/Version**: JavaScript (ES2022, módulos ES) sobre Node.js 22 LTS

**Primary Dependencies**: Ninguna. Solo módulos nativos (`node:http`, `node:fs`, `node:path`,
`node:url`)

**Storage**: Archivos CSV solo-append en `data/` (`registrations.csv`, `feedback.csv`), fuera de git

**Testing**: `node:test` + `node:assert` (nativos), ejecutados con `node --test`

**Target Platform**: Servidor local Linux/macOS/Windows con Node 22; navegadores modernos de
escritorio y móvil

**Project Type**: Aplicación web (servidor Node + páginas estáticas), un solo proyecto

**Performance Goals**: 50 envíos en el mismo minuto sin pérdida de datos (SC-006); envío y
confirmación percibidos como inmediatos

**Constraints**: Sin frameworks, sin ORMs, sin build, sin autenticación, solo-append, cuerpo de
petición ≤16 KB, camelCase

**Scale/Scope**: Un taller, decenas a cientos de filas; 3 páginas, 2 endpoints

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cumplimiento en el diseño | Estado |
|---|---|---|
| I. JS Vanilla + Node | HTML/CSS/JS vanilla; `node:http`; 0 dependencias npm | ✅ |
| II. CSV única persistencia, solo-append | `appendFile` por fila; encabezado con bandera `wx`; nunca `writeFile` sobre datos; escape RFC 4180 | ✅ |
| III. Sin ORMs | `csvStore.js` propio con funciones pequeñas | ✅ |
| IV. Sin autenticación | Sin login/sesiones; solo nombre, email y rol opcionales | ✅ |
| V. camelCase | Código, claves JSON y encabezados CSV en camelCase | ✅ |
| Restricciones Técnicas: validación en servidor | `validators.js` aplicado en cada endpoint | ✅ |
| Restricciones Técnicas: CSV "versionables en el repositorio" | `data/` vive en el proyecto pero se excluye de git (FR-014) | ⚠️ Justificado (ver Complexity Tracking) |
| Flujo: pruebas de solo-append | Prueba de prefijo exacto antes/después de cada escritura | ✅ |

**Resultado (pre-Phase 0)**: PASA con una desviación justificada.
**Re-evaluación (post-Phase 1)**: PASA. El diseño (data-model, contrato, quickstart) no agrega
dependencias, rutas de lectura de datos ni escrituras que no sean append.

## Project Structure

### Documentation (this feature)

```text
specs/001-registro-feedback-taller/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── http-api.md
└── tasks.md             # /speckit-tasks (aún no creado)
```

### Source Code (repository root)

```text
package.json             # "type": "module"; scripts start/test; sin dependencies
server.js                # arranque: lee PORT y DATA_DIR, crea el servidor
.gitignore               # incluye data/
src/
├── app.js               # createApp({ dataDir }): enrutamiento, estáticos, lectura de body JSON
├── csvStore.js          # escapeCsvValue, toCsvRow, ensureCsvFile, appendCsvRow (cola por archivo)
├── validators.js        # validateRegistration, validateFeedback
└── handlers.js          # handleRegistration, handleFeedback
public/
├── index.html           # inicio con enlaces
├── registro.html
├── feedback.html
├── styles.css
└── js/
    ├── formClient.js    # submitJsonForm: fetch + pintado de errores/confirmación
    ├── registro.js
    └── feedback.js
data/                    # generado en ejecución, ignorado por git
tests/
├── helpers/parseCsv.js  # parser mínimo solo para pruebas
├── unit/
│   ├── csvStore.test.js
│   └── validators.test.js
└── integration/
    ├── registrations.test.js
    ├── feedback.test.js
    └── appendOnly.test.js   # prefijo exacto + 50 envíos concurrentes
```

**Structure Decision**: proyecto único. El servidor Node sirve `public/` y la API desde la raíz;
no se separan frontend/backend porque no hay build ni framework. La lógica pura (`csvStore`,
`validators`) queda aislada para pruebas unitarias; `app.js` recibe `dataDir` para que las
pruebas de integración usen un directorio temporal.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| CSV fuera de git, contra "archivos CSV versionables" en Restricciones Técnicas | FR-014 (clarificación 2026-12-11): nombres y emails no deben publicarse en el repositorio | Versionar los CSV expondría datos personales en el historial de git, que no se puede limpiar con un append. Se recomienda enmendar la constitución a v1.0.1 para eliminar la contradicción |
