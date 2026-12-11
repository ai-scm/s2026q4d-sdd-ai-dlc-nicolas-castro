import path from 'node:path';
import { appendCsvRow } from './csvStore.js';
import { validateRegistration, validateFeedback } from './validators.js';

export const REGISTRATIONS_FILE = 'registrations.csv';
export const REGISTRATION_HEADERS = ['registeredAt', 'name', 'email', 'role'];

export const FEEDBACK_FILE = 'feedback.csv';
export const FEEDBACK_HEADERS = ['submittedAt', 'rating', 'comment'];

export async function handleRegistration({ body, dataDir }) {
  const result = validateRegistration(body);
  if (!result.ok) {
    return { status: 400, body: { ok: false, errors: result.errors } };
  }

  const { name, email, role } = result.value;
  const registeredAt = new Date().toISOString();
  await appendCsvRow(path.join(dataDir, REGISTRATIONS_FILE), REGISTRATION_HEADERS, [
    registeredAt,
    name,
    email,
    role,
  ]);
  return { status: 201, body: { ok: true } };
}

// El feedback es anónimo: solo se guardan calificación, comentario y hora (FR-007).
export async function handleFeedback({ body, dataDir }) {
  const result = validateFeedback(body);
  if (!result.ok) {
    return { status: 400, body: { ok: false, errors: result.errors } };
  }

  const { rating, comment } = result.value;
  const submittedAt = new Date().toISOString();
  await appendCsvRow(path.join(dataDir, FEEDBACK_FILE), FEEDBACK_HEADERS, [submittedAt, rating, comment]);
  return { status: 201, body: { ok: true } };
}
