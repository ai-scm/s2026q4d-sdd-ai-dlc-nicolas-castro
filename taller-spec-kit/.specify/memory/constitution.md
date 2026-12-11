<!--
Sync Impact Report
- Version change: (template sin versión) → 1.0.0
- Principios definidos (antes eran placeholders):
  - [PRINCIPLE_1_NAME] → I. JavaScript Vanilla + Node.js
  - [PRINCIPLE_2_NAME] → II. CSV como Única Persistencia (Solo Append)
  - [PRINCIPLE_3_NAME] → III. Sin ORMs
  - [PRINCIPLE_4_NAME] → IV. Sin Autenticación
  - [PRINCIPLE_5_NAME] → V. Convención camelCase
- Secciones añadidas: Restricciones Técnicas, Flujo de Desarrollo, Governance
- Secciones eliminadas: ninguna
- TODOs diferidos: ninguno
-->

# Taller Spec Kit — Registro y Feedback Constitution

Aplicación para registrar asistentes a un taller y recoger su feedback, alojada en un único
repositorio.

## Core Principles

### I. JavaScript Vanilla + Node.js

- El frontend MUST escribirse en HTML, CSS y JavaScript vanilla (APIs nativas del navegador).
- Está PROHIBIDO usar frameworks o librerías de UI de frontend (React, Vue, Angular, Svelte,
  jQuery, etc.).
- El backend MUST ejecutarse sobre Node.js, priorizando los módulos nativos (`http`, `fs`,
  `path`). Cualquier dependencia npm MUST justificarse en el plan de la feature.

**Rationale**: mantener el proyecto pequeño, didáctico y sin etapas de build, de modo que
cualquier participante del taller entienda todo el código.

### II. CSV como Única Persistencia (Solo Append)

- Los datos MUST almacenarse exclusivamente en archivos CSV dentro del repositorio.
  No se permiten bases de datos, JSON de estado, localStorage como fuente de verdad ni
  servicios externos.
- Toda escritura MUST agregar filas al final del archivo (append, p. ej. `fs.appendFile`).
- Está PROHIBIDO sobrescribir, truncar, reordenar o eliminar filas existentes. Correcciones
  o actualizaciones MUST registrarse como filas nuevas (p. ej. con marca de tiempo), y la
  lectura resuelve el estado vigente.
- Cada CSV MUST tener una fila de encabezado fija y los valores MUST escaparse según RFC 4180
  (comillas, comas y saltos de línea).

**Rationale**: un registro inmutable y legible en el repo ofrece trazabilidad completa y
elimina el riesgo de pérdida de datos por sobrescritura.

### III. Sin ORMs

- Está PROHIBIDO usar ORMs, query builders o capas de abstracción de datos de terceros.
- El acceso a los CSV MUST hacerse con funciones propias, pequeñas y explícitas
  (leer, parsear, agregar fila).

**Rationale**: la persistencia es un archivo plano; un ORM añade complejidad sin beneficio.

### IV. Sin Autenticación

- La aplicación MUST NOT implementar login, sesiones, tokens, contraseñas ni control de
  acceso por usuario.
- Por lo tanto, MUST NOT recopilarse datos sensibles más allá de los necesarios para el
  registro y el feedback del taller.

**Rationale**: es una herramienta interna y efímera de taller; el alcance se mantiene mínimo.

### V. Convención camelCase

- Variables, funciones, parámetros, propiedades de objetos, claves JSON de la API y
  encabezados de columnas CSV MUST usar camelCase (p. ej. `fullName`, `submittedAt`).
- Las clases/constructores MAY usar PascalCase; las constantes globales inmutables MAY usar
  UPPER_SNAKE_CASE. Nombres de archivos SHOULD usar camelCase o kebab-case de forma
  consistente dentro del repo.

**Rationale**: una convención única reduce fricción y ambigüedad entre frontend, backend y datos.

## Restricciones Técnicas

- Stack: Node.js (LTS) + HTML/CSS/JS vanilla servido por el propio servidor Node.
- Persistencia: archivos CSV versionables en una carpeta de datos del repositorio.
- Sin pasos de build obligatorios (sin bundlers ni transpiladores).
- Toda entrada de usuario MUST validarse en el servidor antes de agregarse al CSV.
- Todo el proyecto vive en un único repositorio.

## Flujo de Desarrollo

- Se sigue Spec-Driven Development con Spec Kit: `/speckit-specify` → `/speckit-clarify` →
  `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`.
- Cada plan MUST incluir un "Constitution Check" que verifique los principios I–V; cualquier
  desviación MUST documentarse y justificarse en la tabla de complejidad del plan.
- La lógica de lectura/escritura de CSV MUST contar con pruebas que confirmen el
  comportamiento solo-append (el contenido previo del archivo permanece intacto).
- La IA propone; una persona revisa y aprueba spec, plan y tareas antes de implementar.

## Governance

- Esta constitución prevalece sobre cualquier otra práctica o preferencia del proyecto.
- Enmiendas: se proponen mediante `/speckit-constitution`, se documentan en el Sync Impact
  Report y requieren aprobación de una persona del equipo antes de integrarse.
- Versionado semántico:
  - MAJOR: eliminación o redefinición incompatible de un principio.
  - MINOR: nuevo principio o sección, o ampliación material de la guía.
  - PATCH: aclaraciones y correcciones de redacción.
- Cumplimiento: toda revisión de spec, plan o código MUST verificar los principios; las
  violaciones bloquean la integración hasta corregirse o enmendar la constitución.

**Version**: 1.0.0 | **Ratified**: 2026-12-11 | **Last Amended**: 2026-12-11
