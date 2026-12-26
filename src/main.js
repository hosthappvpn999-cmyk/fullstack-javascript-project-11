import './style.css';
import { setLocale, string } from 'yup';
import i18next from 'i18next';
import ru from './locales/ru.js';
import { proxy } from 'valtio/vanilla';
import watch from './view.js';

setLocale({
  mixed: { required: 'errors.required', notOneOf: 'errors.duplicate' },
  string: { url: 'errors.url' },
});

const validate = (url, feeds) => string()
  .trim()
  .required()
  .url()
  .notOneOf(feeds.map((feed) => feed.url))
  .validate(url);

const state = proxy({
  form: { status: 'idle', error: null },
  feeds: [],
});

const handleSubmit = (event) => {
  event.preventDefault();
  const url = new FormData(event.currentTarget).get('url');
  state.form = { status: 'validating', error: null };
  validate(url, state.feeds)
    .then((address) => {
      state.feeds.push({ url: address });
      state.form = { status: 'success', error: null };
    })
    .catch((error) => {
      state.form = { status: 'failed', error: error.message };
    });
};

i18next.init({ lng: 'ru', resources: { ru } }).then((t) => {
  const form = document.querySelector('form');
  watch(state, form, t);
  form.addEventListener('submit', handleSubmit);
});
