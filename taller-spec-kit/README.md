# Taller: registro y feedback

Aplicación mínima para un taller:

1. **Registro**: cada asistente deja su nombre (email y rol opcionales).
2. **Feedback**: cualquier persona califica el taller de 1 a 5 y deja un comentario opcional.
   Es anónimo y no se relaciona con el registro.

No tiene login, edición, borrado ni pantallas para ver resultados. Construida con Spec-Driven
Development (Spec Kit): ver [`specs/001-registro-feedback-taller/`](specs/001-registro-feedback-taller/)
y la constitución en [`.specify/memory/constitution.md`](.specify/memory/constitution.md).

## Requisitos

- Node.js 22 o superior. No hay dependencias: no hace falta `npm install`.

## Uso

```bash
npm start   # http://localhost:3000  (variables opcionales: PORT, DATA_DIR)
npm test    # pruebas unitarias e integración con node:test
```

## Rutas

| Ruta | Descripción |
|---|---|
| `/` | Inicio con enlaces a ambas páginas |
| `/registro` | Formulario de registro |
| `/feedback` | Formulario de feedback |
| `POST /api/registrations` | `{ name, email?, role? }` → `201` / `400` |
| `POST /api/feedback` | `{ rating, comment? }` → `201` / `400` |

Contrato completo: [`contracts/http-api.md`](specs/001-registro-feedback-taller/contracts/http-api.md).

## Datos

- Se guardan en `data/registrations.csv` y `data/feedback.csv`, que se crean solos con su
  encabezado en el primer envío.
- **Solo se agregan filas**; nunca se sobrescribe ni se borra nada.
- La carpeta `data/` está en `.gitignore`: nombres, emails y comentarios **no** se suben al
  repositorio. Para revisar los resultados, abre los archivos localmente.

> ⚠️ Si abres los CSV en una hoja de cálculo, impórtalos como texto o desactiva las fórmulas:
> los valores se guardan tal como se escribieron, y un texto que empiece con `=`, `+`, `-` o `@`
> podría interpretarse como fórmula.

## Estructura

```text
server.js            arranque (PORT, DATA_DIR)
src/app.js           servidor HTTP, estáticos y rutas API
src/handlers.js      registro y feedback → CSV
src/validators.js    validación en servidor
src/csvStore.js      CSV solo-append con escape RFC 4180
public/              páginas HTML, CSS y JS vanilla
tests/               node:test (unit + integración)
```
