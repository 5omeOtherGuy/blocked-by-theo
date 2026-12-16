import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cardResponse } from '../src/cards.mjs';
import { page } from '../src/page.mjs';

const origin = 'https://wall.example';
const home = page(origin, true, []);

test('the homepage icon includes small tab sizes and a high-resolution portrait', () => {
  assert.match(home, /rel="icon" href="\/favicon\.ico\?v=[\w-]+"/);
  const ico = readFileSync(new URL('../public/favicon.ico', import.meta.url));
  assert.equal(ico.readUInt16LE(2), 1);
  const sizes = [];
  for (let i = 0; i < ico.readUInt16LE(4); i++) {
    const offset = 6 + 16 * i;
    assert.equal(ico[offset], ico[offset + 1]);
    sizes.push(ico[offset] || 256);
  }
  for (const size of [16, 32, 48, 256]) assert.ok(sizes.includes(size));
});

for (const kind of ['blocked', 'free']) {
  test(kind + ' results use the homepage icon and their own social card', async () => {
    const url = origin + '/c/' + kind + '/you/sample';
    const response = await cardResponse(new Request(url), {}, {});
    const html = await response.text();
    const icon = home.match(/<link rel="icon"[^>]+>/)[0];
    assert.ok(html.includes(icon));
    for (const key of ['og:image', 'twitter:image']) {
      assert.ok(html.includes(`"${key}" content="${url}.png"`));
    }
    assert.match(html, /name="twitter:description" content="Has Theo blocked you[?]/);
  });
}
