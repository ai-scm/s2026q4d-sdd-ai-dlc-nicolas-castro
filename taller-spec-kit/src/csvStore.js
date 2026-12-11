// Persistencia CSV solo-append (constitución, Principio II).
// Nunca se sobrescribe, trunca ni reordena un archivo: solo se agregan filas.
import { appendFile, mkdir, open } from 'node:fs/promises';
import path from 'node:path';

const writeQueues = new Map();

export function escapeCsvValue(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsvRow(values) {
  return `${values.map(escapeCsvValue).join(',')}\r\n`;
}

// Crea el archivo con su encabezado solo si no existe. La bandera 'wx' falla
// si el archivo ya existe, por lo que un archivo con datos jamás se toca.
export async function ensureCsvFile(filePath, headers) {
  await mkdir(path.dirname(filePath), { recursive: true });
  let fileHandle;
  try {
    fileHandle = await open(filePath, 'wx');
    await fileHandle.write(toCsvRow(headers));
  } catch (error) {
    if (error.code !== 'EEXIST') {
      throw error;
    }
  } finally {
    await fileHandle?.close();
  }
}

// Agrega una fila completa por llamada. Las escrituras a un mismo archivo se
// encadenan en una cola para que envíos simultáneos no se intercalen.
export function appendCsvRow(filePath, headers, values) {
  const queueKey = path.resolve(filePath);
  const previousWrite = writeQueues.get(queueKey) ?? Promise.resolve();
  const nextWrite = previousWrite
    .catch(() => {})
    .then(async () => {
      await ensureCsvFile(filePath, headers);
      await appendFile(filePath, toCsvRow(values));
    });
  writeQueues.set(queueKey, nextWrite);
  return nextWrite;
}
