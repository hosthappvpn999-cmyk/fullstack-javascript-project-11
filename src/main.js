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
  ui: { seenIds: [], modalPostId: null },
});

const addPosts = (feedId, posts) => {
  const links = new Set(state.posts.map((post) => post.link));
  const entries = [];
  posts.forEach((post) => {
    if (links.has(post.link)) return;
    links.add(post.link);
    entries.push({ ...post, id: crypto.randomUUID(), feedId });
  });
  state.posts.unshift(...entries);
};

const updateFeeds = () => {
  const requests = state.feeds.map(({ id, url }) =>
    loadFeed(url).then(({ posts }) => addPosts(id, posts)));
  return Promise.allSettled(requests).then(() => setTimeout(updateFeeds, 5000));
};

const addFeed = (url) => {
  const feedId = crypto.randomUUID();
  return loadFeed(url).then(({ feed, posts }) => {
    state.feeds.unshift({ id: feedId, url, ...feed });
    addPosts(feedId, posts);
    if (state.feeds.length === 1) setTimeout(updateFeeds, 5000);
  });
};

const handleSubmit = (event) => {
  event.preventDefault();
  if (state.form.status === 'loading') return;
  const url = new FormData(event.currentTarget).get('url');
  Object.assign(state.form, { status: 'loading', error: null });
  validate(url, state.feeds)
    .then(addFeed)
    .then(() => {
      state.form.status = 'success';
    })
    .catch((error) => {
      const key = error.message.startsWith('errors.') ? error.message : 'errors.network';
      Object.assign(state.form, { status: 'failed', error: key });
    });
};

const handlePostClick = (event) => {
  const target = event.target.closest('[data-id]');
  if (!target) return;
  const { id } = target.dataset;
  if (!state.ui.seenIds.includes(id)) state.ui.seenIds.push(id);
  if (target.matches('button')) state.ui.modalPostId = id;
};

i18next.init({ lng: 'ru', resources: { ru } }).then((t) => {
  const form = document.querySelector('form[novalidate]');
  watch(state, form, t);
  form.addEventListener('submit', handleSubmit);
  document.querySelector('.posts').addEventListener('click', handlePostClick);
  document.querySelector('dialog').addEventListener('close', () => {
    state.ui.modalPostId = null;
  });
});
