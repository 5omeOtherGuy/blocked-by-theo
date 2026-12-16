import { pageAssets } from './head.mjs';

// Only the hash of the temporary link is deployed. The link opens a form.
// X must confirm the tester's identity before the target is queried.
export function diagnosticPage(path, result, until, tester, control) {
  const expiry = new Date(until).toLocaleString('en-US', {
    timeZone: 'America/Los_Angeles',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  const count = result?.count;
  const measured = Number.isInteger(count);
  const headline = !result
    ? 'block check'
    : !measured
      ? 'inconclusive'
      : count + (count === 1 ? ' post' : ' posts');
  const detail = !result
    ? 'Sign in as @' + tester + ' to check the public timeline of @' + control + '.'
    : measured
      ? 'X reports a public profile with a recent post. ' +
        (count === 0 ? 'An empty timeline suggests a block.' : 'A visible timeline suggests no block.')
      : result.reason;
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Private block check</title>
${pageAssets}
<script src="/check.js" defer></script>
</head><body class="diagnostic"><main>
<header><span class="dot"></span>private test</header>
<h1>${headline}</h1>
${measured ? '<strong>@' + tester + ' viewing @' + control + '</strong>' : ''}
<p>${detail}</p>
<p>Compare three runs. While blocked, expect zero posts. After unblocking, expect at least one. Block again and look for zero.</p>
<form method="post" action="${path}"><button>${result ? 'Run again' : 'Connect X'} →</button></form>
<small>Each run uses X credits. Results are never saved or published.<br>Test closes ${expiry} Pacific.</small>
</main></body></html>`;
}
