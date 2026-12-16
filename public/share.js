export const launch = 'https://x.com/jasonzhang10/status/2132962839090561037';

export function sharingLinks(kind, card) {
  if (!card || !['blocked', 'free'].includes(kind)) return null;
  const caption =
    kind === 'blocked'
      ? 'got blocked by theo so i claimed my badge of honor 😭'
      : 'apparently i’m still flying under the radar lol';
  const intent = (text, url) => 'https://x.com/intent/tweet?' + new URLSearchParams({ text, url });
  // Keep the original post last so X can embed it with the commentary.
  const result = caption + '\n' + card;
  return { share: intent(caption + '\n', card), quote: intent(result + '\n', launch), result };
}
