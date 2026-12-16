import { pageAssets, socialTags } from './head.mjs';
import { isHandle } from '../public/wall.js';
import { decode, encode } from 'fast-png';

const chars = '@abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_';

export async function cardPath(secret, handle, blocked) {
  if (!secret || !isHandle(handle) || typeof blocked !== 'boolean') return null;
  const prefix = '/c/' + (blocked ? 'blocked' : 'free') + '/' + handle;
  const utf8 = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    utf8.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const bytes = await crypto.subtle.sign('HMAC', key, utf8.encode(prefix));
  return (
    prefix + '/' + Array.from(new Uint8Array(bytes, 0, 16), n => n.toString(16).padStart(2, '0')).join('')
  );
}

export async function cardResponse(request, env, headers) {
  const { pathname, origin: base } = new URL(request.url);
  const match = /^\/c\/(blocked|free)\/(\w{1,15})\/([a-f0-9]{32}|sample)(\.png)?$/.exec(pathname);
  if (!match) return null;
  const [, kind, handle, id, image] = match;
  const path = pathname.replace(/\.png$/, '');
  const blocked = kind === 'blocked';
  const sample = id === 'sample' && handle === 'you';
  if (!sample && path !== (await cardPath(env.CARD_KEY, handle, blocked))) return null;
  const title = '@' + handle + (blocked ? ' got blocked by Theo.' : ' hasn’t been blocked by Theo. Yet.');
  const meta = { ...headers, 'X-Robots-Tag': 'noindex', 'Cache-Control': 'public, max-age=86400' };
  const head = request.method === 'HEAD';
  if (image) {
    const cache = globalThis.caches?.default;
    const url = new URL(request.url);
    url.search = '';
    if (!head && cache) {
      const hit = await cache.match(url.href);
      if (hit) return hit;
    }
    const body = head ? null : await render(env.ASSETS, base, kind, handle);
    const response = new Response(body, { headers: { ...meta, 'Content-Type': 'image/png' } });
    if (!head && cache) await cache.put(url.href, response.clone()).catch(() => {});
    return response;
  }
  return new Response(
    head
      ? null
      : `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
${socialTags({
  url: base + path,
  title,
  description: 'Has Theo blocked you? Check your own result.',
  image: base + path + '.png',
})}
${pageAssets}</head>
<body class="shared"><main><img class="ticket" width="1200" height="630" src="${path}.png" alt="${title}">
<a class="primary" href="/">Check yours →</a></main></body></html>`,
    { headers: { ...meta, 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

async function render(assets, base, kind, handle) {
  const load = async name => decode(await (await assets.fetch(base + '/' + name + '.png')).arrayBuffer());
  const [card, glyphs] = await Promise.all([load(kind), load('handles')]);
  // Templates use 224 palette colors. The remaining 32 antialias the handle.
  const bg = card.palette[card.data[0]];
  for (let i = 0; i < 32; i++) card.palette.push(bg.map(v => Math.round(v + ((17 - v) * i) / 31)));
  let x = 64;
  for (const ch of '@' + handle) {
    const offset = chars.indexOf(ch) * 30;
    for (let row = 0; row < 64; row++) {
      const dest = (row + 526) * card.width + x;
      const src = row * glyphs.width + offset;
      for (let i = 0; i < 30; i++) card.data[dest + i] = 224 + (glyphs.data[src + i] >> 3);
    }
    x += 30;
  }
  return encode(card, { zlib: { level: 1 } });
}
