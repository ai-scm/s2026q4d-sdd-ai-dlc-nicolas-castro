import { submitJsonForm } from './formClient.js';

submitJsonForm({
  form: document.getElementById('registrationForm'),
  url: '/api/registrations',
  successMessage: '¡Listo! Quedaste registrado en el taller.',
  toPayload: (form) => ({
    name: form.elements.name.value,
    email: form.elements.email.value,
    role: form.elements.role.value,
  }),
});
