import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sharingLinks } from '../public/share.js';
import { page } from '../src/page.mjs';

for (const kind of ['blocked', 'free'])
  test(kind + ' share and launch quote have separate destinations', () => {
    const card = 'https://blockedbytheo.com/c/' + kind + '/you/sample';
    const links = sharingLinks(kind, card);
    const share = new URL(links.share),
      quote = new URL(links.quote);
    assert.equal(share.searchParams.get('url'), card);
    assert.equal(quote.origin + quote.pathname, 'https://x.com/intent/tweet');
    assert.equal(quote.searchParams.get('url'), 'https://x.com/jasonzhang10/status/2132962839090561037');
    assert.equal(quote.searchParams.get('text'), links.result + '\n');
    assert.equal(links.result, share.searchParams.get('text') + card);
    assert.match(links.result, kind === 'blocked' ? /badge of honor/ : /under the radar/);
  });
test('quote controls require a known result and a card', () => {
  assert.equal(sharingLinks('unknown', 'sample'), null);
  assert.equal(sharingLinks('blocked', null), null);
  assert.match(page('https://example.com', true, []), /id="sharing" hidden[\s\S]+id="quote"/);
});
