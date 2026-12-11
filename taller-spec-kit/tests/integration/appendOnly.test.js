import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from '../helpers/testServer.js';

const CSV_FILES = ['registrations.csv', 'feedback.csv'];

describe('garantía solo-append (SC-004, SC-006)', () => {
  let app;

  before(async () => {
    app = await startTestServer();
  });

  after(async () => {
    await app.stop();
  });

  test('cada estado previo de los CSV es prefijo exacto del siguiente', async () => {
    const submissions = [
      ['/api/registrations', { name: 'Ana' }],
      ['/api/feedback', { rating: 5, comment: 'Excelente' }],
      ['/api/registrations', { name: 'Luis, "el profe"', role: 'docente' }],
      ['/api/feedback', { rating: 0 }],
      ['/api/feedback', { rating: 2, comment: 'Mejorable\nmucho' }],
      ['/api/registrations', { name: '' }],
    ];

    let previousSnapshot = Object.fromEntries(CSV_FILES.map((fileName) => [fileName, '']));
    for (const [pathname, payload] of submissions) {
      await app.postJson(pathname, payload);
      for (const fileName of CSV_FILES) {
        const currentContent = await app.readCsvText(fileName);
        assert.ok(
          currentContent.startsWith(previousSnapshot[fileName]),
          `${fileName} perdió o alteró contenido previo tras ${pathname}`,
        );
        previousSnapshot[fileName] = currentContent;
      }
    }

    assert.equal((await app.readCsvRows('registrations.csv')).length, 1 + 2);
    assert.equal((await app.readCsvRows('feedback.csv')).length, 1 + 2);
  });

  test('50 envíos concurrentes a ambos endpoints producen 50 filas nuevas legibles', async () => {
    const rowCountsBefore = {};
    for (const fileName of CSV_FILES) {
      rowCountsBefore[fileName] = (await app.readCsvRows(fileName)).length;
    }

    const requests = Array.from({ length: 50 }, (_, index) =>
      index % 2 === 0
        ? app.postJson('/api/registrations', { name: `Persona ${index}`, role: `rol, "${index}"` })
        : app.postJson('/api/feedback', { rating: (index % 5) + 1, comment: `comentario ${index}\nlínea 2` }),
    );
    const responses = await Promise.all(requests);
    assert.ok(responses.every((response) => response.status === 201));

    const registrationRows = await app.readCsvRows('registrations.csv');
    const feedbackRows = await app.readCsvRows('feedback.csv');
    assert.equal(registrationRows.length - rowCountsBefore['registrations.csv'], 25);
    assert.equal(feedbackRows.length - rowCountsBefore['feedback.csv'], 25);
    assert.ok(registrationRows.every((row) => row.length === 4));
    assert.ok(feedbackRows.every((row) => row.length === 3));

    const savedNames = new Set(registrationRows.map((row) => row[1]));
    for (let index = 0; index < 50; index += 2) {
      assert.ok(savedNames.has(`Persona ${index}`));
    }
  });
});
