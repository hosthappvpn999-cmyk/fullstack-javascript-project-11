import './style.css';
import { setLocale, string } from 'yup';
import i18next from 'i18next';
import ru from './locales/ru.js';
import { proxy } from 'valtio/vanilla';
import watch from './view.js';
import loadFeed from './load.js';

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
  posts: [],
});

const addFeed = (url) => {
  const feedId = crypto.randomUUID();
  return loadFeed(url).then(({ feed, posts }) => {
    state.feeds.unshift({ id: feedId, url, ...feed });
    const entries = posts.map((post) => ({ ...post, id: crypto.randomUUID(), feedId }));
    state.posts.unshift(...entries);
  });
};

const handleSubmit = (event) => {
  event.preventDefault();
  if (state.form.status === 'loading') return;
  const url = new FormData(event.currentTarget).get('url');
  state.form = { status: 'loading', error: null };
  validate(url, state.feeds)
    .then(addFeed)
    .then(() => {
      state.form = { status: 'success', error: null };
    })
    .catch((error) => {
      const key = error.message.startsWith('errors.') ? error.message : 'errors.network';
      state.form = { status: 'failed', error: key };
    });
};

i18next.init({ lng: 'ru', resources: { ru } }).then((t) => {
  const form = document.querySelector('form');
  watch(state, form, t);
  form.addEventListener('submit', handleSubmit);
});
