import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from '../helpers/testServer.js';

const FILE_NAME = 'feedback.csv';

describe('POST /api/feedback', () => {
  let app;

  before(async () => {
    app = await startTestServer();
  });

  after(async () => {
    await app.stop();
  });

  test('calificación 4 sin comentario → 201 y fila con comentario vacío', async () => {
    const response = await app.postJson('/api/feedback', { rating: 4 });
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { ok: true });

    const rows = await app.readCsvRows(FILE_NAME);
    assert.deepEqual(rows[0], ['submittedAt', 'rating', 'comment']);
    const lastRow = rows.at(-1);
    assert.deepEqual(lastRow.slice(1), ['4', '']);
    assert.equal(new Date(lastRow[0]).toISOString(), lastRow[0]);
  });

  test('calificación 5 con comentario multilínea → se guarda íntegro', async () => {
    const comment = 'Muy claro, "excelente"\nGracias';
    const response = await app.postJson('/api/feedback', { rating: 5, comment });
    assert.equal(response.status, 201);
    assert.deepEqual((await app.readCsvRows(FILE_NAME)).at(-1).slice(1), ['5', comment]);
  });

  test('no requiere registro previo ni guarda datos de asistente', async () => {
    const response = await app.postJson('/api/feedback', { rating: 3, name: 'Ana', email: 'ana@example.com' });
    assert.equal(response.status, 201);
    const rows = await app.readCsvRows(FILE_NAME);
    assert.deepEqual(rows[0], ['submittedAt', 'rating', 'comment']);
    for (const row of rows) {
      assert.equal(row.length, 3);
    }
    assert.equal(await app.readCsvText('registrations.csv'), '');
    assert.ok(!(await app.readCsvText(FILE_NAME)).includes('ana@example.com'));
  });

  for (const [description, payload, field] of [
    ['sin calificación', { comment: 'hola' }, 'rating'],
    ['calificación 6', { rating: 6 }, 'rating'],
    ['calificación 0', { rating: 0 }, 'rating'],
    ['calificación decimal', { rating: 4.5 }, 'rating'],
    ['calificación texto', { rating: '4' }, 'rating'],
    ['comentario de 1001 caracteres', { rating: 4, comment: 'c'.repeat(1001) }, 'comment'],
  ]) {
    test(`${description} → 400 errors.${field} sin escribir`, async () => {
      const before = await app.readCsvText(FILE_NAME);
      const response = await app.postJson('/api/feedback', payload);
      assert.equal(response.status, 400);
      const body = await response.json();
      assert.equal(typeof body.errors[field], 'string');
      assert.equal(await app.readCsvText(FILE_NAME), before);
    });
  }

  test('GET /api/feedback → 405 (no hay vista de datos)', async () => {
    assert.equal((await fetch(`${app.baseUrl}/api/feedback`)).status, 405);
  });

  test('GET /feedback → 200 HTML', async () => {
    const response = await fetch(`${app.baseUrl}/feedback`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.match(await response.text(), /name="rating"/);
  });
});
