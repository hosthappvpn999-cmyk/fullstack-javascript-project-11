import { subscribe } from 'valtio/vanilla';

const element = (tag, classes, text = '') => {
  const node = document.createElement(tag);
  node.className = classes;
  node.textContent = text;
  return node;
};

const renderList = (container, title, items, renderItem) => {
  const heading = element('h2', 'p-4 text-xl font-bold', title);
  const list = element('ul', 'divide-y divide-gray-200');
  list.append(...items.map(renderItem));
  container.classList.add('self-start', 'rounded', 'border', 'border-gray-200');
  container.replaceChildren(heading, list);
};

const renderFeed = (feed) => {
  const item = element('li', 'p-4');
  const title = element('h3', 'font-bold', feed.title);
  const description = element('p', 'text-sm text-gray-500', feed.description);
  item.append(title, description);
  return item;
};

const renderPost = (post, seen, t) => {
  const item = element('li', 'flex items-center justify-between gap-3 px-4 py-3');
  const link = element('a', 'wrap-anywhere text-blue-700 hover:underline', post.title);
  link.classList.add(seen ? 'font-normal' : 'font-bold');
  link.dataset.id = post.id;
  link.dataset.seen = String(seen);
  link.href = post.link;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  const button = element(
    'button',
    'rounded border border-blue-600 px-3 py-1 text-sm text-blue-600 hover:bg-blue-600 hover:text-white',
    t('preview'),
  );
  button.dataset.id = post.id;
  button.type = 'button';
  item.append(link, button);
  return item;
};

export default function watch(state, form, t) {
  const input = form.elements.url;
  const button = form.querySelector('button');
  const feedback = document.querySelector('#feedback');
  const feeds = document.querySelector('.feeds');
  const posts = document.querySelector('.posts');

  subscribe(state.feeds, () => renderList(feeds, t('feeds'), state.feeds, renderFeed));
  subscribe(state.posts, () => {
    renderList(posts, t('posts'), state.posts, (post) =>
      renderPost(post, state.ui.seenIds.includes(post.id), t));
  });

  const dialog = document.querySelector('dialog');
  dialog.querySelector('a').textContent = t('read');
  const [cross, close] = dialog.querySelectorAll('button');
  cross.setAttribute('aria-label', t('close'));
  close.textContent = t('close');

  subscribe(state.ui, () => {
    const id = state.ui.modalPostId;
    if (!id) return;
    const post = state.posts.find((item) => item.id === id);
    dialog.querySelector('h2').textContent = post.title;
    dialog.querySelector('[data-test="modal-body"]').textContent = post.description;
    dialog.querySelector('a').href = post.link;
    dialog.showModal();
  });

  subscribe(state.ui.seenIds, () => {
    const id = state.ui.seenIds.at(-1);
    const link = posts.querySelector(`a[data-id="${id}"]`);
    link.dataset.seen = 'true';
    link.classList.replace('font-bold', 'font-normal');
  });

  subscribe(state.form, () => {
    const { status, error } = state.form;
    input.readOnly = status === 'loading';
    button.disabled = status === 'loading';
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
