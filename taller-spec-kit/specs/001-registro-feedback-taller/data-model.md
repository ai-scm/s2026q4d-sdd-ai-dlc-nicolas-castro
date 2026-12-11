# Data Model: Registro y Feedback de Taller

Dos entidades independientes, **sin relación entre sí** (spec: feedback anónimo). Cada una se
persiste en su propio CSV dentro de `data/` (excluido de git). Las filas solo se agregan.

## Registration → `data/registrations.csv`

| Columna | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `registeredAt` | ISO 8601 UTC (`2026-12-11T14:03:22.123Z`) | Sí (servidor) | Asignado por el servidor al recibir |
| `name` | texto | Sí | Recortado; 1–100 caracteres |
| `email` | texto | No | Recortado; si no está vacío: ≤254 caracteres y formato `x@y.z` |
| `role` | texto libre | No | Recortado; ≤100 caracteres |

Encabezado: `registeredAt,name,email,role`

## Feedback → `data/feedback.csv`

| Columna | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `submittedAt` | ISO 8601 UTC | Sí (servidor) | Asignado por el servidor al recibir |
| `rating` | entero | Sí | Número JSON entero en 1..5; se rechazan strings, decimales y fuera de rango |
| `comment` | texto | No | Recortado; ≤1000 caracteres; puede contener saltos de línea |

Encabezado: `submittedAt,rating,comment`

## Reglas transversales

- Campos opcionales ausentes, `null` o vacíos se guardan como celda vacía.
- Campos no reconocidos en la petición se ignoran (nunca se persisten).
- Escape RFC 4180 en todas las celdas; filas terminadas en `\r\n`.
- **Ciclo de vida**: una fila, una vez escrita, es inmutable. No hay estados ni transiciones;
  no hay edición ni borrado (FR-010/011).
- **Identidad**: no hay id ni unicidad; duplicados permitidos (Assumptions del spec).
