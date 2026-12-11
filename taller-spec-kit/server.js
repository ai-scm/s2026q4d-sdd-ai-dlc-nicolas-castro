import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './src/app.js';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT ?? 3000);
const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(projectRoot, 'data');

createApp({ dataDir }).listen(port, () => {
  console.log(`Taller: registro y feedback en http://localhost:${port}`);
  console.log(`Datos (CSV solo-append): ${dataDir}`);
});
