export default function parseRss(xml) {
  const document = new DOMParser().parseFromString(xml, 'application/xml');
  const channel = document.querySelector('rss > channel');
  if (!channel || document.querySelector('parsererror')) {
    throw new Error('errors.invalidRss');
  }

  const read = (node, tag) => node.querySelector(`:scope > ${tag}`)?.textContent.trim() ?? '';
  const feed = {
    title: read(channel, 'title'),
    description: read(channel, 'description'),
  };
  const posts = Array.from(channel.querySelectorAll('item'), (item) => ({
    title: read(item, 'title'),
    link: read(item, 'link'),
    description: read(item, 'description'),
  })).filter(({ link }) => /^https?:\/\//i.test(link));
  return { feed, posts };
}
