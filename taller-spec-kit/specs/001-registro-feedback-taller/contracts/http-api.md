# HTTP Contract: Registro y Feedback de Taller

Base: `http://localhost:3000` (puerto configurable con `PORT`). Sin autenticación.

## Páginas (GET, `text/html`)

| Ruta | Contenido |
|---|---|
| `/` | Inicio con enlaces a `/registro` y `/feedback` |
| `/registro` | Formulario de registro (Historia 1) |
| `/feedback` | Formulario de feedback (Historia 2) |
| `/styles.css`, `/js/*.js` | Recursos estáticos |

Cualquier otra ruta → `404`. No existe ninguna ruta que liste o exporte datos (FR-013).

## POST `/api/registrations`

Request `Content-Type: application/json`:

```json
{ "name": "Ana Pérez", "email": "ana@example.com", "role": "estudiante" }
```

`email` y `role` son opcionales.

## POST `/api/feedback`

Request `Content-Type: application/json`:

```json
{ "rating": 4, "comment": "Muy claro" }
```

`comment` es opcional. `rating` debe ser número JSON entero 1..5.

## Respuestas (ambos endpoints)

| Status | Cuándo | Body |
|---|---|---|
| `201` | Válido y guardado | `{ "ok": true }` |
| `400` | Validación fallida | `{ "ok": false, "errors": { "<campo>": "<mensaje en español>" } }` |
| `400` | JSON mal formado | `{ "ok": false, "errors": { "body": "Solicitud inválida" } }` |
| `405` | Método distinto de POST | `{ "ok": false, "errors": { "method": "Método no permitido" } }` |
| `413` | Cuerpo > 16 KB | `{ "ok": false, "errors": { "body": "Solicitud demasiado grande" } }` |
| `415` | `Content-Type` no es JSON | `{ "ok": false, "errors": { "body": "Se esperaba JSON" } }` |
| `500` | Error al guardar | `{ "ok": false, "errors": { "server": "No se pudo guardar, intenta de nuevo" } }` |

En cualquier respuesta distinta de `201` **no se escribe nada** en los CSV.

### Mensajes de validación

| Campo | Mensaje |
|---|---|
| `name` | `El nombre es obligatorio` / `El nombre no puede superar 100 caracteres` |
| `email` | `El email no es válido` |
| `role` | `El rol no puede superar 100 caracteres` |
| `rating` | `La calificación es obligatoria y debe ser un número entero de 1 a 5` |
| `comment` | `El comentario no puede superar 1000 caracteres` |
