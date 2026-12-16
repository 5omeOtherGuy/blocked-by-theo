import { pageAssets, socialTags } from './head.mjs';
import { wallRow } from '../public/wall.js';

const title = 'Blocked by Theo?';
const description = 'Has @theo blocked you on X? Connect your account to check and see who’s on the wall.';

function wallRows(entries) {
  if (!entries) return '';
  if (!entries.length) return '<li class="empty">no one yet</li>';
  return entries.map(wallRow).join('');
}

export const page = (origin, ready, entries) => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="canonical" href="${origin}/">
<meta name="description" content="${description}">
${socialTags({
  url: origin + '/',
  title,
  description,
  image: origin + '/og.png',
  alt: 'Blocked by @theo? A red prohibition sign over Theo’s portrait.',
})}
${pageAssets}
<script type="module" src="/app.js?v=search1"></script>
</head><body>

<main>
<section id="intro">
<h1>blocked <span class="face"><img src="/theo.jpg" alt=""></span><br>by <span class="theo">@theo</span>?</h1>
<div class="act">
<form action="/auth/start" method="post"><button ${ready ? '' : 'disabled'}>Connect X →</button></form>
<small class="privacy">Read-only. We don’t store your X access token or posts. <a href="https://github.com/jasonzh0/blocked-by-theo" target="_blank" rel="noopener noreferrer">Open source ↗</a><br>
Blocked accounts appear on the wall. You can remove yourself anytime.</small>
${ready ? '' : '<small>sign-in is awaiting setup</small>'}
</div>
</section>

<section id="result" hidden aria-live="polite">
<span class="face"><img src="/theo.jpg" alt=""></span>
<p class="nb" id="verdict"></p>
<p class="sub"><b id="who"></b><span id="line"></span></p>
<div id="sharing" hidden>
<img id="card" class="ticket" width="1200" height="630" alt="">
<div class="actions">
<a id="share" class="primary" target="_blank" rel="noopener noreferrer">Share on X ↗</a>
<a id="quote" target="_blank" rel="noopener noreferrer">Quote launch on X ↗</a>
<a id="save" download>Download PNG ↓</a>
</div>
<small>Anyone with the link can see your handle and result.</small>
<div id="quote-help" hidden>
<p>If X shows two links, copy your result below, open the <a id="original" target="_blank" rel="noopener noreferrer">original post</a> and choose Repost → Quote. Paste your result there.</p>
<textarea id="quote-text" aria-label="Result to copy" rows="3" readonly></textarea>
</div>
</div>
<div class="ctl">
<button id="add" hidden>Add me back to the wall →</button>
<button id="remove" class="ghost" hidden>Remove me from the wall</button>
</div>
</section>

<p id="notice" role="status"></p>
<form id="signout" action="/auth/logout" method="post" hidden><button class="link">sign out</button></form>
</main>

<aside>
<div id="wall-tools">
<header><h2>the wall</h2><span id="count">${entries?.length ?? ''}</span>
<span class="live"><span class="dot"></span>live</span>
<button id="new-members" hidden aria-controls="feed"></button></header>
<label class="search" hidden>
<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
<input id="wall-search" type="search" placeholder="Search by handle" aria-label="Search the wall by X handle" aria-controls="feed" autocomplete="off" autocapitalize="off" spellcheck="false">
</label>
<p id="search-status" role="status"></p>
<p id="wall-status" role="status">${entries ? '' : 'Wall unavailable. Retrying…'}</p>
</div>
<ol id="feed">${wallRows(entries)}</ol>
<footer>created by <a href="https://x.com/jasonzhang10" target="_blank" rel="noopener noreferrer">@jasonzhang10</a></footer>
</aside>

<canvas id="confetti"></canvas>
</body></html>`;
