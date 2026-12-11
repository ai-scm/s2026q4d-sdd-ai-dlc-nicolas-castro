# Research: Registro y Feedback de Taller

**Feature**: `001-registro-feedback-taller` | **Date**: 2026-12-11

No había ítems `NEEDS CLARIFICATION` en el Technical Context: el stack lo fija la constitución.
Este documento registra las decisiones técnicas tomadas para cumplirla.

## 1. Runtime y servidor HTTP

- **Decision**: Node.js 22 LTS (instalado: v22.23.5) con el módulo nativo `node:http`, módulos
  ES (`"type": "module"`) y cero dependencias npm.
- **Rationale**: la constitución exige Node con módulos nativos y justificar cada dependencia; la
  app tiene 3 páginas estáticas y 2 endpoints, que `node:http` cubre sin esfuerzo.
- **Alternatives considered**: Express/Fastify (dependencia innecesaria para 2 rutas).

## 2. Frontend

- **Decision**: HTML estático + CSS + JS vanilla servidos por el propio servidor. Cada formulario
  usa `fetch` para enviar JSON y muestra los errores por campo sin recargar la página. Validación
  nativa HTML (`required`, `type="email"`, `maxlength`, `min`/`max`) como primera capa.
- **Rationale**: Principio I (sin frameworks) y sin paso de build. Enviar con `fetch` permite
  conservar lo escrito cuando hay errores (FR-009).
- **Alternatives considered**: envío de formulario clásico con redirect (más difícil mostrar
  errores por campo conservando valores sin plantillas del lado servidor).

## 3. Persistencia CSV solo-append

- **Decision**: dos archivos en `data/` (`registrations.csv`, `feedback.csv`). Escritura con
  `fs.promises.appendFile` de **una fila completa por llamada**. Si el archivo no existe, se crea
  con el encabezado usando la bandera `wx` (falla si ya existe, sin pisar nada). Las escrituras a
  un mismo archivo se serializan con una cola de promesas en memoria por archivo.
- **Rationale**: Principio II (append, nunca sobrescribir). La cola evita intercalado de filas
  ante envíos simultáneos (SC-006) en un único proceso Node. `wx` garantiza que crear el
  encabezado nunca trunca un archivo existente.
- **Alternatives considered**: `writeFile` del archivo completo (prohibido por la constitución);
  locks de archivo entre procesos (innecesario: un solo proceso).

## 4. Escape CSV (RFC 4180)

- **Decision**: función propia `escapeCsvValue`: si el valor contiene `,`, `"`, `\r` o `\n`, se
  envuelve en comillas dobles y las comillas internas se duplican. Filas terminadas en `\r\n`.
  Para pruebas, un `parseCsv` propio mínimo que soporte campos entre comillas.
- **Rationale**: Principio III (sin librerías de datos) y edge case de comas/comillas/saltos.
- **Alternatives considered**: `csv-stringify`/`papaparse` (dependencias evitables).
- **Riesgo aceptado**: inyección de fórmulas al abrir el CSV en una hoja de cálculo (valores que
  empiezan con `=`, `+`, `-`, `@`). Los datos son locales y solo los revisa quien facilita; el
  spec pide guardar el texto íntegro, por lo que no se altera. Documentado en quickstart.

## 5. Datos fuera de git

- **Decision**: `data/` se agrega a `.gitignore`; la carpeta y los archivos se crean al arrancar o
  en la primera escritura. La ruta es configurable con la variable de entorno `DATA_DIR` (usada
  por las pruebas con un directorio temporal).
- **Rationale**: FR-014 (Clarificación 2026-12-11).

## 6. Validación en servidor

- **Decision**: módulo `validators.js` con funciones puras `validateRegistration` y
  `validateFeedback` que devuelven `{ ok, value, errors }`. Recortan espacios, aplican límites
  (nombre/rol 100, email 254, comentario 1000), regex de email simple
  (`^[^\s@]+@[^\s@]+\.[^\s@]+$`) y calificación entera 1–5 (rechaza `"4"`, `4.5`, `0`, `6`).
  Campos desconocidos se ignoran. Cuerpo máximo de la petición: 16 KB (413 si se supera).
- **Rationale**: FR-002/003/006/008 y edge cases de longitud.

## 7. Pruebas

- **Decision**: `node:test` + `node:assert` nativos (`node --test`). Unitarias para escape CSV,
  validadores y append; integración levantando el servidor en un puerto efímero con `DATA_DIR`
  temporal y usando `fetch`. Prueba explícita de solo-append: el contenido previo del archivo es
  prefijo exacto del contenido posterior. Prueba de 50 envíos concurrentes.
- **Rationale**: Flujo de Desarrollo de la constitución exige pruebas de solo-append; sin
  dependencias de testing.
- **Alternatives considered**: Jest/Vitest (dependencias innecesarias).

## 8. Convenciones

- **Decision**: camelCase en código, claves JSON y encabezados CSV; archivos en camelCase
  (`csvStore.js`); páginas con nombres cortos en minúscula (`registro.html`). Rutas públicas:
  `/`, `/registro`, `/feedback`; API: `POST /api/registrations`, `POST /api/feedback`.
