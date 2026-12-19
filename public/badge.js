// A profile picture with a red band reading BLOCKED BY @THEO along its lower edge.
// X shows profile pictures as circles, so the band stays inside the inscribed circle.
export const size = 800;
const band = 112;
const radius = size / 2 - band / 2;
const label = 'BLOCKED BY @THEO';
const type = 64;
const tracking = 0.07 * type;
const mark = 0.86 * type;
const colors = { red: '#ff2d20', paper: '#f3f0e8', ink: '#0d0d0c', paper2: '#e6e1d4' };

// Spreads items of the given widths along the bottom of a circle so they read left to right.
// `gaps` is one number for every pair of neighbours, or a list with one entry per pair.
// Returns the angle of each item's centre in canvas terms: 0 points right and π/2 points down.
export function arcLayout(widths, r, gaps = 0) {
  const between = widths.slice(1).map((_, i) => (Array.isArray(gaps) ? gaps[i] : gaps));
  const total = [...widths, ...between].reduce((sum, w) => sum + w, 0);
  let along = 0;
  return widths.map((w, i) => {
    const angle = Math.PI / 2 + (total / 2 - along - w / 2) / r;
    along += w + (between[i] ?? 0);
    return angle;
  });
}

function cover(ctx, image) {
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  const x = (image.naturalWidth - side) / 2,
    y = (image.naturalHeight - side) / 2;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, x, y, side, side, 0, 0, size, size);
}

// Stands in for accounts without a profile photo and for the sample previews.
function silhouette(ctx) {
  ctx.fillStyle = colors.paper2;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = colors.ink;
  ctx.beginPath();
  ctx.arc(size / 2, 0.4 * size, 0.17 * size, 0, 2 * Math.PI);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size / 2, 0.98 * size, 0.36 * size, 0.36 * size, 0, Math.PI, 2 * Math.PI);
  ctx.fill();
}

// The sign stays upright like the letters beside it.
function prohibition(ctx, x, y, angle) {
  const r = mark / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle - Math.PI / 2);
  ctx.fillStyle = colors.paper;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, 2 * Math.PI);
  ctx.fill();
  ctx.strokeStyle = colors.red;
  ctx.lineWidth = 7;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.arc(0, 0, r - 9, 0, 2 * Math.PI);
  const d = (r - 9) * Math.SQRT1_2;
  ctx.moveTo(-d, -d);
  ctx.lineTo(d, d);
  ctx.stroke();
  ctx.restore();
}

// Draws onto an 800 × 800 canvas. Pass null for `image` to use the silhouette.
export function drawBadge(canvas, image, font = 'Archivo, sans-serif') {
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (image) cover(ctx, image);
  else silhouette(ctx);

  ctx.font = `800 ${type}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glyphs = [...label];
  const widths = [mark, ...glyphs.map(g => ctx.measureText(g).width)];
  const gaps = glyphs.map((_, i) => (i === 0 ? 0.32 * type : tracking));
  const angles = arcLayout(widths, radius, gaps);
  const first = angles[0] + widths[0] / 2 / radius,
    last = angles.at(-1) - widths.at(-1) / 2 / radius;

  // A thin ring closes the frame. The band is thicker where the words sit.
  const c = size / 2;
  ctx.strokeStyle = colors.red;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(c, c, c - 7, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.lineWidth = band;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(c, c, radius, last, first);
  ctx.stroke();

  prohibition(ctx, c + radius * Math.cos(angles[0]), c + radius * Math.sin(angles[0]), angles[0]);
  ctx.fillStyle = colors.paper;
  glyphs.forEach((glyph, i) => {
    const angle = angles[i + 1];
    ctx.save();
    ctx.translate(c + radius * Math.cos(angle), c + radius * Math.sin(angle));
    ctx.rotate(angle - Math.PI / 2);
    ctx.fillText(glyph, 0, 3);
    ctx.restore();
  });
  return canvas;
}
