// Levanta la app en un puerto efímero con un DATA_DIR temporal (solo pruebas).
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createApp } from '../../src/app.js';
import { parseCsv } from './parseCsv.js';

export async function startTestServer({ dataDir } = {}) {
  const tempDir = await mkdtemp(path.join(tmpdir(), 'tallerApp-'));
  const resolvedDataDir = dataDir ?? path.join(tempDir, 'data');
  const server = createApp({ dataDir: resolvedDataDir });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  return {
    baseUrl,
    tempDir,
    dataDir: resolvedDataDir,
    postJson(pathname, body) {
      return fetch(`${baseUrl}${pathname}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    },
    async readCsvText(fileName) {
      try {
        return await readFile(path.join(resolvedDataDir, fileName), 'utf8');
      } catch (error) {
        if (error.code === 'ENOENT') {
          return '';
        }
        throw error;
      }
    },
    async readCsvRows(fileName) {
      return parseCsv(await this.readCsvText(fileName));
    },
    async stop() {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
      await rm(tempDir, { recursive: true, force: true });
    },
  };
}
