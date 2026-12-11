// Validación en servidor (FR-008). Reglas: specs/001-registro-feedback-taller/data-model.md
export const FIELD_LIMITS = {
  name: 100,
  email: 254,
  role: 100,
  comment: 1000,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MESSAGES = {
  nameRequired: 'El nombre es obligatorio',
  nameTooLong: `El nombre no puede superar ${FIELD_LIMITS.name} caracteres`,
  emailInvalid: 'El email no es válido',
  roleTooLong: `El rol no puede superar ${FIELD_LIMITS.role} caracteres`,
  roleNotText: 'El rol debe ser texto',
  ratingInvalid: 'La calificación es obligatoria y debe ser un número entero de 1 a 5',
  commentTooLong: `El comentario no puede superar ${FIELD_LIMITS.comment} caracteres`,
  commentNotText: 'El comentario debe ser texto',
};

// Devuelve el texto recortado, '' si falta, o null si no es texto.
function normalizeText(value) {
  if (value === undefined || value === null) {
    return '';
  }
  return typeof value === 'string' ? value.trim() : null;
}

function buildResult(value, errors) {
  const ok = Object.keys(errors).length === 0;
  return { ok, value: ok ? value : null, errors };
}

export function validateRegistration(input) {
  const errors = {};

  const name = normalizeText(input?.name);
  if (!name) {
    errors.name = MESSAGES.nameRequired;
  } else if (name.length > FIELD_LIMITS.name) {
    errors.name = MESSAGES.nameTooLong;
  }

  const email = normalizeText(input?.email);
  if (email === null || (email !== '' && (email.length > FIELD_LIMITS.email || !EMAIL_PATTERN.test(email)))) {
    errors.email = MESSAGES.emailInvalid;
  }

  const role = normalizeText(input?.role);
  if (role === null) {
    errors.role = MESSAGES.roleNotText;
  } else if (role.length > FIELD_LIMITS.role) {
    errors.role = MESSAGES.roleTooLong;
  }

  return buildResult({ name, email, role }, errors);
}

export function validateFeedback(input) {
  const errors = {};

  const rating = input?.rating;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = MESSAGES.ratingInvalid;
  }

  const comment = normalizeText(input?.comment);
  if (comment === null) {
    errors.comment = MESSAGES.commentNotText;
  } else if (comment.length > FIELD_LIMITS.comment) {
    errors.comment = MESSAGES.commentTooLong;
  }

  return buildResult({ rating, comment }, errors);
}
