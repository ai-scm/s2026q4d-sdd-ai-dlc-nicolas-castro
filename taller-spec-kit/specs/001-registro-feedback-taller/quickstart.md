# Quickstart: Registro y Feedback de Taller

## Requisitos

- Node.js 22 LTS (`node --version`). No hay `npm install`: el proyecto no tiene dependencias.

## Ejecutar

```bash
npm start            # equivale a: node server.js  (PORT=3000, DATA_DIR=./data por defecto)
npm test             # equivale a: node --test
```

Abrir `http://localhost:3000`.

## Escenarios de validación

Contratos: [contracts/http-api.md](./contracts/http-api.md) · Datos: [data-model.md](./data-model.md)

1. **Registro mínimo (US1-1)**: en `/registro` enviar solo nombre → confirmación; última fila de
   `data/registrations.csv` con `email` y `role` vacíos.
2. **Registro completo (US1-2)**: nombre, email y rol → fila con los tres valores.
3. **Nombre vacío / email inválido (US1-3, US1-4)**: mensaje por campo, lo escrito se conserva y
   el número de líneas del CSV no cambia.
4. **Feedback (US2-1, US2-2)**: en `/feedback` calificar 4 sin comentario y 5 con comentario →
   dos filas nuevas en `data/feedback.csv`.
5. **Calificación inválida (US2-4)**:
   ```bash
   curl -i -X POST localhost:3000/api/feedback -H 'Content-Type: application/json' -d '{"rating":6}'
   ```
   → `400`, sin filas nuevas.
6. **Caracteres especiales**: registrar `name` = `Pérez, "Ana"` y un comentario con salto de
   línea → el CSV queda bien formado (las pruebas lo vuelven a parsear).
7. **Solo-append**: copiar el CSV, hacer un envío y comprobar que la copia es prefijo exacto del
   archivo nuevo (`cmp -n $(stat -c%s copia.csv) copia.csv data/feedback.csv`).
8. **Datos fuera de git**: `git status` tras enviar datos no muestra `data/`.
9. **Sin vistas de datos (FR-013)**: `GET /api/registrations` → `405`; no hay rutas de listado.

## Nota de seguridad

Si se abren los CSV en una hoja de cálculo, desactivar la evaluación de fórmulas o importarlos
como texto: los valores se guardan íntegros (ver research.md §4).
