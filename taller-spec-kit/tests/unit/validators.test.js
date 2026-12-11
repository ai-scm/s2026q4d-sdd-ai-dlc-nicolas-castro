import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { validateRegistration, validateFeedback } from '../../src/validators.js';

describe('validateRegistration', () => {
  test('acepta solo nombre y deja email y rol vacíos', () => {
    const result = validateRegistration({ name: '  Ana  ' });
    assert.equal(result.ok, true);
    assert.deepEqual(result.value, { name: 'Ana', email: '', role: '' });
  });

  test('acepta nombre, email y rol recortando espacios', () => {
    const result = validateRegistration({ name: 'Ana', email: ' ana@example.com ', role: ' estudiante ' });
    assert.equal(result.ok, true);
    assert.deepEqual(result.value, { name: 'Ana', email: 'ana@example.com', role: 'estudiante' });
  });

  test('trata null como opcional vacío', () => {
    const result = validateRegistration({ name: 'Ana', email: null, role: null });
    assert.equal(result.ok, true);
    assert.deepEqual(result.value, { name: 'Ana', email: '', role: '' });
  });

  test('rechaza nombre ausente, vacío o solo espacios', () => {
    for (const name of [undefined, '', '   ']) {
      const result = validateRegistration({ name });
      assert.equal(result.ok, false);
      assert.equal(result.errors.name, 'El nombre es obligatorio');
    }
  });

  test('rechaza nombre que no es texto', () => {
    const result = validateRegistration({ name: 123 });
    assert.equal(result.ok, false);
    assert.equal(result.errors.name, 'El nombre es obligatorio');
  });

  test('acepta nombre de 100 caracteres y rechaza 101', () => {
    assert.equal(validateRegistration({ name: 'a'.repeat(100) }).ok, true);
    const result = validateRegistration({ name: 'a'.repeat(101) });
    assert.equal(result.errors.name, 'El nombre no puede superar 100 caracteres');
  });

  test('rechaza email con formato inválido', () => {
    for (const email of ['ana', 'ana@', 'ana@example', 'a b@example.com', 42]) {
      const result = validateRegistration({ name: 'Ana', email });
      assert.equal(result.ok, false);
      assert.equal(result.errors.email, 'El email no es válido');
    }
  });

  test('rechaza email de más de 254 caracteres', () => {
    const email = `${'a'.repeat(250)}@x.co`;
    assert.equal(validateRegistration({ name: 'Ana', email }).errors.email, 'El email no es válido');
  });

  test('rechaza rol de más de 100 caracteres', () => {
    const result = validateRegistration({ name: 'Ana', role: 'r'.repeat(101) });
    assert.equal(result.errors.role, 'El rol no puede superar 100 caracteres');
  });

  test('descarta campos desconocidos', () => {
    const result = validateRegistration({ name: 'Ana', rating: 5, isAdmin: true });
    assert.deepEqual(Object.keys(result.value), ['name', 'email', 'role']);
  });
});

describe('validateFeedback', () => {
  test('acepta calificaciones enteras de 1 a 5 sin comentario', () => {
    for (const rating of [1, 2, 3, 4, 5]) {
      const result = validateFeedback({ rating });
      assert.equal(result.ok, true);
      assert.deepEqual(result.value, { rating, comment: '' });
    }
  });

  test('rechaza calificación ausente, fuera de rango, decimal, texto o null', () => {
    for (const rating of [undefined, 0, 6, 4.5, '4', null, -1]) {
      const result = validateFeedback({ rating });
      assert.equal(result.ok, false, `debería rechazar ${String(rating)}`);
      assert.equal(result.errors.rating, 'La calificación es obligatoria y debe ser un número entero de 1 a 5');
    }
  });

  test('recorta el comentario y permite saltos de línea', () => {
    const result = validateFeedback({ rating: 5, comment: '  Muy bien\nGracias  ' });
    assert.equal(result.value.comment, 'Muy bien\nGracias');
  });

  test('acepta comentario de 1000 caracteres y rechaza 1001', () => {
    assert.equal(validateFeedback({ rating: 3, comment: 'c'.repeat(1000) }).ok, true);
    const result = validateFeedback({ rating: 3, comment: 'c'.repeat(1001) });
    assert.equal(result.errors.comment, 'El comentario no puede superar 1000 caracteres');
  });

  test('descarta campos desconocidos (sin datos de asistente)', () => {
    const result = validateFeedback({ rating: 4, name: 'Ana', email: 'ana@example.com' });
    assert.deepEqual(Object.keys(result.value), ['rating', 'comment']);
  });
});
