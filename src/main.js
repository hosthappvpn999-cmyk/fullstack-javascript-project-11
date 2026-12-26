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

const addPosts = (state, feedId, posts) => {
  const links = new Set(state.posts.map((post) => post.link));
  const entries = [];
  posts.forEach((post) => {
    if (links.has(post.link)) return;
    links.add(post.link);
    const id = String(state.posts.length + entries.length + 1);
    entries.push({ ...post, id, feedId });
  });
  state.posts.unshift(...entries);
};

const updateFeeds = (state) => {
  const requests = state.feeds.map(({ id, url }) =>
    loadFeed(url).then(({ posts }) => addPosts(state, id, posts)));
  return Promise.allSettled(requests).then(() => setTimeout(updateFeeds, 5000, state));
};

const addFeed = (state, url) => {
  const feedId = String(state.feeds.length + 1);
  return loadFeed(url).then(({ feed, posts }) => {
    state.feeds.unshift({ id: feedId, url, ...feed });
    addPosts(state, feedId, posts);
    if (state.feeds.length === 1) setTimeout(updateFeeds, 5000, state);
  });
};

const handleSubmit = (state, event) => {
  event.preventDefault();
  if (state.form.status === 'loading') return;
  const url = new FormData(event.currentTarget).get('url');
  Object.assign(state.form, { status: 'loading', error: null });
  validate(url, state.feeds)
    .then((address) => addFeed(state, address))
    .then(() => {
      state.form.status = 'success';
    })
    .catch((error) => {
      const key = error.message.startsWith('errors.') ? error.message : 'errors.network';
      Object.assign(state.form, { status: 'failed', error: key });
    });
};

const handlePostClick = (state, event) => {
  const target = event.target.closest('[data-id]');
  if (!target) return;
  const { id } = target.dataset;
  if (!state.ui.seenIds.includes(id)) state.ui.seenIds.push(id);
  if (target.matches('button')) state.ui.modalPostId = id;
};

const init = (t) => {
  const state = proxy({
    form: { status: 'idle', error: null },
    feeds: [],
    posts: [],
    ui: { seenIds: [], modalPostId: null },
  });
  const form = document.querySelector('.rss-form');
  watch(state, form, t);
  form.addEventListener('submit', (event) => handleSubmit(state, event));
  const posts = document.querySelector('.posts');
  posts.addEventListener('click', (event) => handlePostClick(state, event));
  document.querySelector('dialog').addEventListener('close', () => {
    state.ui.modalPostId = null;
  });
};

i18next.createInstance().init({ lng: 'ru', resources: { ru } }).then(init);
