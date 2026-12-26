import './style.css';
import { string } from 'yup';
import { proxy } from 'valtio/vanilla';
import watch from './view.js';

const validate = (url, feeds) => string()
  .trim()
  .required('Не должно быть пустым')
  .url('Ссылка должна быть валидным URL')
  .notOneOf(feeds.map((feed) => feed.url), 'RSS уже существует')
  .validate(url);

const state = proxy({
  form: { status: 'idle', error: null },
  feeds: [],
});

const form = document.querySelector('form');
watch(state, form);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const url = new FormData(form).get('url');
  state.form = { status: 'validating', error: null };
  validate(url, state.feeds)
    .then((address) => {
      state.feeds.push({ url: address });
      state.form = { status: 'success', error: null };
    })
    .catch((error) => {
      state.form = { status: 'failed', error: error.message };
    });
});
