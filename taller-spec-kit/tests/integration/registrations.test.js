import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { startTestServer } from '../helpers/testServer.js';

const FILE_NAME = 'registrations.csv';
const HEADER = ['registeredAt', 'name', 'email', 'role'];

describe('POST /api/registrations', () => {
  let app;

  before(async () => {
    app = await startTestServer();
  });

  after(async () => {
    await app.stop();
  });

  test('solo nombre → 201 y fila con email y rol vacíos (sin cookies ni cabeceras extra)', async () => {
    const response = await app.postJson('/api/registrations', { name: 'Ana' });
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { ok: true });

    const rows = await app.readCsvRows(FILE_NAME);
    assert.deepEqual(rows[0], HEADER);
    const lastRow = rows.at(-1);
    assert.deepEqual(lastRow.slice(1), ['Ana', '', '']);
    assert.ok(!Number.isNaN(Date.parse(lastRow[0])));
    assert.equal(new Date(lastRow[0]).toISOString(), lastRow[0]);
  });

  test('nombre, email y rol → 201 y fila completa', async () => {
    const response = await app.postJson('/api/registrations', {
      name: 'Luis',
      email: 'luis@example.com',
      role: 'docente',
    });
    assert.equal(response.status, 201);
    const lastRow = (await app.readCsvRows(FILE_NAME)).at(-1);
    assert.deepEqual(lastRow.slice(1), ['Luis', 'luis@example.com', 'docente']);
  });

  test('caracteres especiales se guardan íntegros', async () => {
    const name = 'Pérez, "Ana"';
    const role = 'rol con\nsalto';
    const response = await app.postJson('/api/registrations', { name, role });
    assert.equal(response.status, 201);
    const lastRow = (await app.readCsvRows(FILE_NAME)).at(-1);
    assert.deepEqual(lastRow.slice(1), [name, '', role]);
  });

  for (const [description, payload, field] of [
    ['nombre vacío', { name: '   ' }, 'name'],
    ['email inválido', { name: 'Ana', email: 'no-es-email' }, 'email'],
    ['nombre de 101 caracteres', { name: 'n'.repeat(101) }, 'name'],
  ]) {
    test(`${description} → 400 errors.${field} sin escribir`, async () => {
      const before = await app.readCsvText(FILE_NAME);
      const response = await app.postJson('/api/registrations', payload);
      assert.equal(response.status, 400);
      const body = await response.json();
      assert.equal(body.ok, false);
      assert.equal(typeof body.errors[field], 'string');
      assert.equal(await app.readCsvText(FILE_NAME), before);
    });
  }

  test('GET /api/registrations → 405 (no hay vista de datos)', async () => {
    const response = await fetch(`${app.baseUrl}/api/registrations`);
    assert.equal(response.status, 405);
    assert.equal(response.headers.get('allow'), 'POST');
  });

  test('GET /registro → 200 HTML', async () => {
    const response = await fetch(`${app.baseUrl}/registro`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.match(await response.text(), /<form/);
  });
});

describe('errores de transporte (ninguno escribe en CSV)', () => {
  let app;

  before(async () => {
    app = await startTestServer();
  });

  after(async () => {
    await app.stop();
  });

  const assertNoData = async () => {
    assert.equal(await app.readCsvText(FILE_NAME), '');
    assert.equal(await app.readCsvText('feedback.csv'), '');
  };

  test('Content-Type no JSON → 415', async () => {
    const response = await fetch(`${app.baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: 'name=Ana',
    });
    assert.equal(response.status, 415);
    await assertNoData();
  });

  test('cuerpo mayor a 16 KB → 413', async () => {
    const response = await app.postJson('/api/registrations', { name: 'Ana', role: 'x'.repeat(17 * 1024) });
    assert.equal(response.status, 413);
    await assertNoData();
  });

  test('JSON mal formado → 400 errors.body', async () => {
    const response = await fetch(`${app.baseUrl}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"rating": 5',
    });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).errors.body, 'Solicitud inválida');
    await assertNoData();
  });

  test('JSON que no es objeto → 400', async () => {
    const response = await app.postJson('/api/registrations', ['Ana']);
    assert.equal(response.status, 400);
    await assertNoData();
  });

  test('ruta desconocida → 404', async () => {
    assert.equal((await fetch(`${app.baseUrl}/api/desconocida`)).status, 404);
    assert.equal((await fetch(`${app.baseUrl}/no-existe`)).status, 404);
    assert.equal((await fetch(`${app.baseUrl}/js/../../server.js`)).status, 404);
  });
});

describe('error al guardar', () => {
  test('si no se puede escribir → 500 con mensaje y sin cambios', async () => {
    const blockerDir = await mkdtemp(path.join(tmpdir(), 'tallerBlocked-'));
    const blockedDataDir = path.join(blockerDir, 'noEsCarpeta');
    await writeFile(blockedDataDir, 'archivo, no carpeta');

    const app = await startTestServer({ dataDir: blockedDataDir });
    try {
      const response = await app.postJson('/api/registrations', { name: 'Ana' });
      assert.equal(response.status, 500);
      assert.equal((await response.json()).errors.server, 'No se pudo guardar, intenta de nuevo');
      assert.equal(await readFile(blockedDataDir, 'utf8'), 'archivo, no carpeta');
    } finally {
      await app.stop();
      await rm(blockerDir, { recursive: true, force: true });
    }
  });
});
