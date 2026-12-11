import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleRegistration, handleFeedback } from './handlers.js';

const PUBLIC_DIR = fileURLToPath(new URL('../public/', import.meta.url));
const MAX_BODY_BYTES = 16 * 1024;

const PAGE_ROUTES = {
  '/': 'index.html',
  '/registro': 'registro.html',
  '/feedback': 'feedback.html',
};

const STATIC_ASSET_PATTERN = /^\/(styles\.css|js\/[A-Za-z0-9_-]+\.js)$/;

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

const apiRoutes = {
  '/api/registrations': handleRegistration,
  '/api/feedback': handleFeedback,
};

class HttpError extends Error {
  constructor(status, errors) {
    super(Object.values(errors).join('; '));
    this.status = status;
    this.errors = errors;
  }
}

export function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

export function readJsonBody(req) {
  const contentType = (req.headers['content-type'] ?? '').toLowerCase();
  if (!contentType.startsWith('application/json')) {
    req.resume();
    return Promise.reject(new HttpError(415, { body: 'Se esperaba JSON' }));
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let receivedBytes = 0;
    let isTooLarge = false;

    req.on('data', (chunk) => {
      receivedBytes += chunk.length;
      if (receivedBytes > MAX_BODY_BYTES) {
        isTooLarge = true;
        chunks.length = 0;
        return;
      }
      if (!isTooLarge) {
        chunks.push(chunk);
      }
    });

    req.on('end', () => {
      if (isTooLarge) {
        reject(new HttpError(413, { body: 'Solicitud demasiado grande' }));
        return;
      }
      try {
        const parsedBody = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (parsedBody === null || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
          throw new Error('El cuerpo no es un objeto');
        }
        resolve(parsedBody);
      } catch {
        reject(new HttpError(400, { body: 'Solicitud inválida' }));
      }
    });

    req.on('error', reject);
  });
}

async function serveStatic(res, pathname) {
  let relativePath = PAGE_ROUTES[pathname];
  if (!relativePath && STATIC_ASSET_PATTERN.test(pathname)) {
    relativePath = pathname.slice(1);
  }
  if (!relativePath) {
    return false;
  }

  try {
    const content = await readFile(path.join(PUBLIC_DIR, relativePath));
    res.writeHead(200, { 'Content-Type': CONTENT_TYPES[path.extname(relativePath)] });
    res.end(content);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}

export function createApp({ dataDir }) {
  return http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');

    try {
      const apiHandler = apiRoutes[pathname];
      if (apiHandler) {
        if (req.method !== 'POST') {
          res.setHeader('Allow', 'POST');
          sendJson(res, 405, { ok: false, errors: { method: 'Método no permitido' } });
          return;
        }
        const body = await readJsonBody(req);
        const result = await apiHandler({ body, dataDir });
        sendJson(res, result.status, result.body);
        return;
      }

      if ((req.method === 'GET' || req.method === 'HEAD') && (await serveStatic(res, pathname))) {
        return;
      }

      if (pathname.startsWith('/api/')) {
        sendJson(res, 404, { ok: false, errors: { path: 'Ruta no encontrada' } });
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Página no encontrada');
      }
    } catch (error) {
      if (error instanceof HttpError) {
        sendJson(res, error.status, { ok: false, errors: error.errors });
        return;
      }
      console.error(error);
      sendJson(res, 500, { ok: false, errors: { server: 'No se pudo guardar, intenta de nuevo' } });
    }
  });
}
