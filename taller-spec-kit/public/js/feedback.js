import { submitJsonForm } from './formClient.js';

submitJsonForm({
  form: document.getElementById('feedbackForm'),
  url: '/api/feedback',
  successMessage: '¡Gracias! Recibimos tu feedback.',
  toPayload: (form) => {
    const selectedRating = form.elements.rating.value;
    const payload = { comment: form.elements.comment.value };
    // Sin selección se omite la calificación para que el servidor devuelva su error.
    if (selectedRating !== '') {
      payload.rating = Number(selectedRating);
    }
    return payload;
  },
});
