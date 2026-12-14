const COLORS = {
  Fiction: ['#1e3a8a', '#3b82f6', '#bfdbfe'],
  'Non-Fiction': ['#065f46', '#10b981', '#a7f3d0'],
  Academic: ['#5b21b6', '#8b5cf6', '#ddd6fe'],
  Comics: ['#991b1b', '#ef4444', '#fecaca'],
};

function cleanXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function splitTitleLines(title, maxChars = 16) {
  const words = String(title).split(/\s+/);
  const lines = [];
  let line = '';

  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (next.length <= maxChars) {
      line = next;
    } else {
      if (line) lines.push(line);
      line = w;
      if (lines.length === 3) break;
    }
  }
  if (line && lines.length < 4) lines.push(line);
  return lines;
}

function generateCoverSvgBuffer({ title, author, category }) {
  const [c1, c2, accent] = COLORS[category] || COLORS.Fiction;
  const lines = splitTitleLines(title);

  const titleMarkup = lines
    .map(
      (text, i) =>
        `<text x="28" y="${120 + i * 32}" font-family="Georgia, serif" font-size="24" font-weight="bold" fill="#ffffff">${cleanXml(text)}</text>`
    )
    .join('\n  ');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="460" viewBox="0 0 320 460">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="100%" stop-color="${c2}" />
    </linearGradient>
  </defs>
  <rect width="320" height="460" rx="8" fill="url(#bg)" />
  <rect x="14" y="0" width="8" height="460" fill="rgba(0,0,0,0.2)" />
  <rect x="28" y="28" width="120" height="26" rx="13" fill="rgba(255,255,255,0.18)" />
  <text x="88" y="46" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="${accent}">${cleanXml(category.toUpperCase())}</text>
  <line x1="28" y1="74" x2="292" y2="74" stroke="rgba(255,255,255,0.28)" stroke-width="1" />
  ${titleMarkup}
  <line x1="28" y1="365" x2="292" y2="365" stroke="rgba(255,255,255,0.28)" stroke-width="1" />
  <text x="28" y="395" font-family="Arial, sans-serif" font-size="13" fill="${accent}">AUTHOR</text>
  <text x="28" y="420" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#ffffff">${cleanXml(author)}</text>
</svg>`;

  return Buffer.from(svg, 'utf-8');
}

module.exports = { generateCoverSvgBuffer };
