---

description: "Task list for Registro y Feedback de Taller"
---

# Tasks: Registro y Feedback de Taller

**Input**: Design documents from `/specs/001-registro-feedback-taller/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/http-api.md, quickstart.md

**Tests**: Incluidas. La constitución (Flujo de Desarrollo) exige pruebas del comportamiento
solo-append, y plan.md define pruebas unitarias e integración con `node:test`. Escribir las
pruebas primero y verificar que fallan antes de implementar.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)
- Paths relativos a la raíz del proyecto `taller-spec-kit/` (proyecto único, ver plan.md)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicialización del proyecto sin dependencias

- [ ] T001 Create `package.json` with `"name": "taller-registro-feedback"`, `"type": "module"`, `"engines": { "node": ">=22" }`, scripts `"start": "node server.js"` and `"test": "node --test"`, and NO `dependencies`/`devDependencies` (research.md §1)
- [ ] T002 [P] Create `.gitignore` containing `data/` and `node_modules/` (spec FR-014, research.md §5)
- [ ] T003 [P] Create directories per plan.md: `src/`, `public/js/`, `tests/helpers/`, `tests/unit/`, `tests/integration/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Almacenamiento CSV solo-append y servidor HTTP base que ambas historias usan

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Tests for Foundational

- [ ] T004 [P] Create minimal RFC 4180 parser `parseCsv(text)` (quoted fields, escaped `""`, embedded commas/newlines, `\r\n` rows) returning an array of row arrays in `tests/helpers/parseCsv.js` (test-only, research.md §4)
- [ ] T005 [P] Write unit tests in `tests/unit/csvStore.test.js`: `escapeCsvValue` leaves plain text unchanged, quotes values with `,` `"` `\r` `\n` and doubles inner quotes, maps `null`/`undefined` to empty; `toCsvRow` joins with `,` and ends in `\r\n`; `ensureCsvFile` creates file with header only when missing and never truncates an existing file; `appendCsvRow` round-trips through `parseCsv` with special characters; previous file content is an exact prefix of content after append; 50 concurrent `appendCsvRow` calls yield 50 intact rows (use a temp dir from `fs.mkdtemp`)

### Implementation for Foundational

- [ ] T006 Implement `src/csvStore.js` exporting `escapeCsvValue(value)`, `toCsvRow(values)`, `ensureCsvFile(filePath, headers)` (create parent dir with `mkdir -p`, write header with flag `wx`, ignore `EEXIST`), and `appendCsvRow(filePath, headers, values)` that serializes writes per file path with an in-memory promise queue and uses `fs.promises.appendFile` with one full row per call; MUST NOT call `writeFile` on existing data (constitution Principle II, research.md §3–4). Make T005 pass
- [ ] T007 Implement `src/app.js` exporting `createApp({ dataDir })` returning an `http.Server` request handler with: static serving from `public/` for `/` → `index.html`, `/registro` → `registro.html`, `/feedback` → `feedback.html`, `/styles.css`, `/js/*.js` (correct `Content-Type`, path traversal blocked); helper `readJsonBody(req)` enforcing `Content-Type: application/json` (415), max 16 KB (413), malformed JSON (400 `{ errors: { body: "Solicitud inválida" } }`); helper `sendJson(res, status, body)`; a route table `apiRoutes` mapping `POST` paths to handlers, 405 for wrong method on known API paths, 404 otherwise, and 500 `{ errors: { server: ... } }` on unexpected errors (contracts/http-api.md)
- [ ] T008 Implement `server.js` reading `PORT` (default 3000) and `DATA_DIR` (default `./data` resolved from the project root), calling `createApp({ dataDir })`, listening, and logging the URL
- [ ] T009 [P] Create `public/styles.css` with simple, responsive, accessible styles (readable labels, visible focus, `.fieldError` and `.formMessage` success/error states)
- [ ] T010 [P] Create `public/index.html` (lang `es`) with a title and links to `/registro` and `/feedback` (spec FR-015)
- [ ] T011 [P] Implement `public/js/formClient.js` exporting `submitJsonForm({ form, url, toPayload, onSuccess })`: prevents default submit, sends JSON with `fetch`, on `201` shows a confirmation in `.formMessage` and resets the form, on `400` renders each `errors[field]` next to its input (`aria-describedby`, `aria-invalid`) and keeps typed values, on network/5xx shows a generic error (spec FR-009)

**Checkpoint**: `npm test` passes for csvStore; `npm start` serves `/` with links

---

## Phase 3: User Story 1 - Registrarse en el taller (Priority: P1) 🎯 MVP

**Goal**: Una persona se registra con nombre (email y rol opcionales) y queda una fila en `data/registrations.csv`

**Independent Test**: Enviar `/registro` solo con nombre y luego con los tres campos → confirmación y filas correctas; nombre vacío o email inválido → error por campo y sin filas nuevas

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T012 [P] [US1] Write unit tests for `validateRegistration` in `tests/unit/validators.test.js` covering every rule of data-model.md `Registration.name`, `Registration.email`, `Registration.role` (trim, required, empty optional, length limits, email format) and that unknown fields are dropped from `value`
- [ ] T013 [P] [US1] Write integration tests in `tests/integration/registrations.test.js` (server on port 0 with temp `DATA_DIR`, `fetch`): name only → 201 and row with empty email/role; full payload → 201 and row; blank name → 400 `errors.name`; bad email → 400 `errors.email`; 101-char name → 400; in every 400 case the CSV line count is unchanged; `registeredAt` is a valid ISO date; values with `,` `"` and newline round-trip via `parseCsv`; `GET /api/registrations` → 405; `GET /registro` → 200 HTML

### Implementation for User Story 1

- [ ] T014 [US1] Implement `validateRegistration(input)` in `src/validators.js` returning `{ ok, value, errors }` per data-model.md `Registration.name`, `Registration.email`, `Registration.role`, with the Spanish messages from contracts/http-api.md (research.md §6). Make T012 pass
- [ ] T015 [US1] Implement `handleRegistration({ body, dataDir })` in `src/handlers.js`: validate, on error return 400 `{ ok: false, errors }`; on success append `[registeredAt, name, email, role]` to `<dataDir>/registrations.csv` with header `registeredAt,name,email,role` via `appendCsvRow`, setting data-model.md `Registration.registeredAt` server-side as `new Date().toISOString()`; return 201 `{ ok: true }`
- [ ] T016 [US1] Register `POST /api/registrations` → `handleRegistration` in the `apiRoutes` table of `src/app.js`
- [ ] T017 [P] [US1] Create `public/registro.html` (lang `es`) with a form: `name` (required, `maxlength` per data-model.md `Registration.name`), `email` (`type="email"`, optional, `maxlength` per data-model.md `Registration.email`), `role` (optional, `maxlength` per data-model.md `Registration.role`), a submit button, a `.formMessage` live region (`aria-live="polite"`), a link back to `/`; loads `js/registro.js` as module
- [ ] T018 [US1] Implement `public/js/registro.js` wiring the form to `submitJsonForm` with `url: '/api/registrations'` and payload `{ name, email, role }`. Make T013 pass

**Checkpoint**: Historia 1 funciona y se prueba de forma independiente (MVP)

---

## Phase 4: User Story 2 - Calificar el taller (Priority: P2)

**Goal**: Una persona envía una calificación 1–5 con comentario opcional, anónima, y queda una fila en `data/feedback.csv`

**Independent Test**: Enviar `/feedback` con calificación 4 sin comentario y 5 con comentario → filas correctas sin ningún dato de asistente; sin calificación o fuera de rango → error y sin filas nuevas. No requiere haberse registrado

### Tests for User Story 2 ⚠️

- [ ] T019 [P] [US2] Add unit tests for `validateFeedback` to `tests/unit/validators.test.js` covering data-model.md `Feedback.rating` (accepts integers 1..5; rejects missing, `0`, `6`, `4.5`, `"4"`, `null`) and data-model.md `Feedback.comment` (trim, optional, 1000 limit, newlines allowed)
- [ ] T020 [P] [US2] Write integration tests in `tests/integration/feedback.test.js`: rating 4 without comment → 201 and row with empty comment; rating 5 with multiline comment → row round-trips via `parseCsv`; missing/invalid rating → 400 `errors.rating` and line count unchanged; 1001-char comment → 400; extra fields like `name` are not persisted (CSV header is exactly `submittedAt,rating,comment`); `GET /api/feedback` → 405; `GET /feedback` → 200 HTML

### Implementation for User Story 2

- [ ] T021 [US2] Implement `validateFeedback(input)` in `src/validators.js` per data-model.md `Feedback.rating` and `Feedback.comment` with Spanish messages from contracts/http-api.md. Make T019 pass
- [ ] T022 [US2] Implement `handleFeedback({ body, dataDir })` in `src/handlers.js`: validate; on success append `[submittedAt, rating, comment]` to `<dataDir>/feedback.csv` with header `submittedAt,rating,comment`, setting data-model.md `Feedback.submittedAt` server-side; never include attendee data (spec FR-007); return 201/400 per contract
- [ ] T023 [US2] Register `POST /api/feedback` → `handleFeedback` in the `apiRoutes` table of `src/app.js`
- [ ] T024 [P] [US2] Create `public/feedback.html` (lang `es`) with a `fieldset`/`legend` of five radio inputs `rating` values 1–5 per data-model.md `Feedback.rating` (required), a `textarea` `comment` (`maxlength` per data-model.md `Feedback.comment`), submit button, `.formMessage` live region, link back to `/`; loads `js/feedback.js` as module
- [ ] T025 [US2] Implement `public/js/feedback.js` wiring the form to `submitJsonForm` with `url: '/api/feedback'` and payload `{ rating: Number(selected), comment }` (omit `rating` when none selected so the server returns the required error). Make T020 pass

**Checkpoint**: Historias 1 y 2 funcionan de forma independiente

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Garantías transversales de la constitución y validación final

- [ ] T026 [P] Write `tests/integration/appendOnly.test.js`: after N mixed registration/feedback submissions, each earlier snapshot of both CSVs is an exact byte prefix of the later content; 50 concurrent POSTs across both endpoints produce exactly 50 new parseable rows (spec SC-004, SC-006)
- [ ] T027 [P] Add integration tests to `tests/integration/registrations.test.js` for transport errors: non-JSON `Content-Type` → 415, body > 16 KB → 413, malformed JSON → 400, unknown path → 404; none writes to CSV
- [ ] T028 Verify FR-013: grep `src/` and confirm no route reads or returns CSV content; confirm no `writeFile`/`truncate`/`rm` is used on data files in `src/csvStore.js`
- [ ] T029 [P] Create `README.md` at project root: purpose, `npm start`/`npm test`, routes, data location (`data/`, ignored by git), and the spreadsheet formula note from quickstart.md
- [ ] T030 Run `npm test` and every scenario in `specs/001-registro-feedback-taller/quickstart.md`, including `git status` showing no `data/`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias
- **Foundational (Phase 2)**: depende de Setup; BLOQUEA ambas historias
- **US1 (Phase 3)** y **US2 (Phase 4)**: dependen solo de Foundational
- **Polish (Phase 5)**: depende de US1 y US2

### User Story Dependencies

- **US1 (P1)**: independiente
- **US2 (P2)**: independiente de US1 (feedback anónimo, sin relación). Comparte archivos
  `src/validators.js`, `src/handlers.js`, `src/app.js` y `tests/unit/validators.test.js`, por lo
  que sus tareas sobre esos archivos no se ejecutan en paralelo con las de US1

### Within Each Phase

- T004 → T005 → T006 (parser de pruebas, pruebas, implementación)
- T006 → T007 → T008
- US1: T012/T013 → T014 → T015 → T016; T017 → T018
- US2: T019/T020 → T021 → T022 → T023; T024 → T025

### Parallel Opportunities

- Setup: T002, T003
- Foundational: T004 junto a T009, T010, T011 (archivos distintos); T005 tras T004
- US1: T012, T013, T017 en paralelo
- US2: T019 tras T012 (mismo archivo); T020, T024 en paralelo
- Polish: T026, T027, T029 en paralelo

---

## Parallel Example: User Story 1

```bash
Task: "Write unit tests for validateRegistration in tests/unit/validators.test.js"
Task: "Write integration tests in tests/integration/registrations.test.js"
Task: "Create public/registro.html"
```

## Parallel Example: User Story 2

```bash
Task: "Write integration tests in tests/integration/feedback.test.js"
Task: "Create public/feedback.html"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: Setup
2. Phase 2: Foundational (CSV solo-append + servidor)
3. Phase 3: US1
4. **STOP and VALIDATE**: escenarios 1–3 de quickstart.md
5. Demo del registro

### Incremental Delivery

1. Setup + Foundational → base lista
2. US1 → validar → demo (MVP)
3. US2 → validar → demo
4. Polish → `npm test` + quickstart completo

---

## Notes

- [P] = archivos distintos, sin dependencias pendientes
- Verificar que las pruebas fallan antes de implementar
- Commit después de cada tarea o grupo lógico
- Nunca usar `writeFile` sobre CSV con datos (constitución, Principio II)
