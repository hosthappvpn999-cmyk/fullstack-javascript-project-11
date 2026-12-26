import axios from 'axios';
import parseRss from './parser.js';

export default function loadFeed(url) {
  const proxyUrl = new URL('https://allorigins.hexlet.app/get');
  proxyUrl.searchParams.set('disableCache', 'true');
  proxyUrl.searchParams.set('url', url);
  return axios.get(proxyUrl.href, { timeout: 10000 })
    .then(({ data }) => {
      if (data.status?.error || data.status?.http_code >= 400) {
        throw new Error('errors.network');
      }
      return parseRss(data.contents);
    });
}
