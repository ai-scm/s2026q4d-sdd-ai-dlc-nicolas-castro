import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, appendFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { escapeCsvValue, toCsvRow, ensureCsvFile, appendCsvRow } from '../../src/csvStore.js';
import { parseCsv } from '../helpers/parseCsv.js';

const headers = ['submittedAt', 'rating', 'comment'];

describe('escapeCsvValue', () => {
  test('deja el texto simple sin cambios', () => {
    assert.equal(escapeCsvValue('Ana'), 'Ana');
    assert.equal(escapeCsvValue(4), '4');
  });

  test('entrecomilla valores con coma, comillas o saltos de línea', () => {
    assert.equal(escapeCsvValue('a,b'), '"a,b"');
    assert.equal(escapeCsvValue('dijo "hola"'), '"dijo ""hola"""');
    assert.equal(escapeCsvValue('línea1\nlínea2'), '"línea1\nlínea2"');
    assert.equal(escapeCsvValue('a\rb'), '"a\rb"');
  });

  test('convierte null y undefined en celda vacía', () => {
    assert.equal(escapeCsvValue(null), '');
    assert.equal(escapeCsvValue(undefined), '');
  });
});

describe('toCsvRow', () => {
  test('une con comas y termina en CRLF', () => {
    assert.equal(toCsvRow(['a', 'b,c', '']), 'a,"b,c",\r\n');
  });
});

describe('almacenamiento en archivo', () => {
  let tempDir;
  let filePath;

  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(tmpdir(), 'csvStore-'));
    filePath = path.join(tempDir, 'nested', 'feedback.csv');
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  test('ensureCsvFile crea el archivo solo con el encabezado', async () => {
    await ensureCsvFile(filePath, headers);
    assert.equal(await readFile(filePath, 'utf8'), 'submittedAt,rating,comment\r\n');
  });

  test('ensureCsvFile nunca trunca un archivo existente', async () => {
    await ensureCsvFile(filePath, headers);
    await appendFile(filePath, 'x,1,existente\r\n');
    const before = await readFile(filePath, 'utf8');
    await ensureCsvFile(filePath, headers);
    assert.equal(await readFile(filePath, 'utf8'), before);
  });

  test('appendCsvRow conserva caracteres especiales (ida y vuelta)', async () => {
    const values = ['2026-12-11T00:00:00.000Z', 5, 'Pérez, "Ana"\nsegunda línea'];
    await appendCsvRow(filePath, headers, values);
    const rows = parseCsv(await readFile(filePath, 'utf8'));
    assert.deepEqual(rows, [headers, ['2026-12-11T00:00:00.000Z', '5', 'Pérez, "Ana"\nsegunda línea']]);
  });

  test('el contenido previo es prefijo exacto del contenido posterior', async () => {
    await appendCsvRow(filePath, headers, ['t1', 3, 'uno']);
    const before = await readFile(filePath, 'utf8');
    await appendCsvRow(filePath, headers, ['t2', 4, 'dos']);
    const after = await readFile(filePath, 'utf8');
    assert.ok(after.startsWith(before));
    assert.ok(after.length > before.length);
  });

  test('50 escrituras concurrentes producen 50 filas intactas', async () => {
    const writes = Array.from({ length: 50 }, (_, index) =>
      appendCsvRow(filePath, headers, [`t${index}`, (index % 5) + 1, `comentario, "${index}"\ncon salto`]),
    );
    await Promise.all(writes);
    const rows = parseCsv(await readFile(filePath, 'utf8'));
    assert.equal(rows.length, 51);
    assert.deepEqual(rows[0], headers);
    const comments = new Set(rows.slice(1).map((row) => row[2]));
    for (let index = 0; index < 50; index += 1) {
      assert.ok(comments.has(`comentario, "${index}"\ncon salto`));
    }
    for (const row of rows) {
      assert.equal(row.length, 3);
    }
  });
});
