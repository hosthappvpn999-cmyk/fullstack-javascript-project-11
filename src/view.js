import { subscribe } from 'valtio/vanilla';

export default function watch(state, form, t) {
  const input = form.elements.url;
  const feedback = document.querySelector('#feedback');

  subscribe(state, () => {
    const { status, error } = state.form;
    input.setAttribute('aria-invalid', String(status === 'failed'));
    feedback.classList.toggle('text-red-400', status === 'failed');
    feedback.classList.toggle('text-green-400', status === 'success');
    feedback.textContent = error ? t(error) : '';
    if (status === 'success') {
      feedback.textContent = t('success');
      form.reset();
      input.focus();
    }
  });
}
