import { subscribe } from 'valtio/vanilla';

export default function watch(state, form) {
  const input = form.elements.url;
  const feedback = document.querySelector('#feedback');

  subscribe(state, () => {
    const { status, error } = state.form;
    input.setAttribute('aria-invalid', String(status === 'failed'));
    feedback.classList.toggle('text-red-400', status === 'failed');
    feedback.classList.toggle('text-green-400', status === 'success');
    feedback.textContent = error ?? '';
    if (status === 'success') {
      feedback.textContent = 'RSS успешно загружен';
      form.reset();
      input.focus();
    }
  });
}
