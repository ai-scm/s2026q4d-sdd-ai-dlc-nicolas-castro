// Envío de formularios como JSON con mensajes por campo (FR-009).
function showMessage(messageElement, text, type) {
  messageElement.textContent = text;
  messageElement.classList.remove('success', 'error');
  if (type) {
    messageElement.classList.add(type);
  }
}

function clearErrors(form) {
  for (const fieldWrapper of form.querySelectorAll('[data-field]')) {
    fieldWrapper.classList.remove('hasError');
    fieldWrapper.querySelector('.fieldError').textContent = '';
    for (const input of fieldWrapper.querySelectorAll('input, textarea')) {
      input.removeAttribute('aria-invalid');
    }
  }
}

function renderErrors(form, errors) {
  let firstInvalidInput = null;
  const unmatchedMessages = [];

  for (const [fieldName, errorMessage] of Object.entries(errors)) {
    const fieldWrapper = form.querySelector(`[data-field="${fieldName}"]`);
    if (!fieldWrapper) {
      unmatchedMessages.push(errorMessage);
      continue;
    }
    fieldWrapper.classList.add('hasError');
    fieldWrapper.querySelector('.fieldError').textContent = errorMessage;
    for (const input of fieldWrapper.querySelectorAll('input, textarea')) {
      input.setAttribute('aria-invalid', 'true');
      firstInvalidInput ??= input;
    }
  }

  firstInvalidInput?.focus();
  return unmatchedMessages;
}

export function submitJsonForm({ form, url, toPayload, successMessage }) {
  const messageElement = form.querySelector('.formMessage');
  const submitButton = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors(form);
    showMessage(messageElement, '', null);
    submitButton.disabled = true;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toPayload(form)),
      });
      const result = await response.json().catch(() => ({}));

      if (response.status === 201) {
        form.reset();
        showMessage(messageElement, successMessage, 'success');
        return;
      }

      if (response.status === 400 && result.errors) {
        const otherMessages = renderErrors(form, result.errors);
        const summary = otherMessages.length > 0 ? otherMessages.join(' ') : 'Revisa los campos marcados.';
        showMessage(messageElement, summary, 'error');
        return;
      }

      const serverMessage = result.errors ? Object.values(result.errors).join(' ') : '';
      showMessage(messageElement, serverMessage || 'No se pudo enviar. Intenta de nuevo.', 'error');
    } catch {
      showMessage(messageElement, 'No se pudo conectar con el servidor. Intenta de nuevo.', 'error');
    } finally {
      submitButton.disabled = false;
    }
  });
}
