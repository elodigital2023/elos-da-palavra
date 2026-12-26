// Gera public/og.png (1200x630), a imagem de prévia nas redes. Uso: CHROMIUM_PATH=... node scripts/make-og.cjs
const fs = require('fs');
const path = require('path');
const { chromium } = require('@playwright/test');
const d = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/data/arcs.json'), 'utf8'));
const W = 1200, base = 560, pad = 60;
const total = d.books.reduce((n, b) => n + b[1], 0);
let x = pad; const pos = {};
for (const [id, v] of d.books) { const w = (v / total) * (W - pad * 2); pos[id] = x + w / 2; x += w; }
const max = d.arcs[0][2];
const nt = new Set(d.books.slice(39).map((b) => b[0]));
const arcs = d.arcs.slice(0, d.draw).map(([a, b, n]) => {
  const p1 = Math.min(pos[a], pos[b]), p2 = Math.max(pos[a], pos[b]), r = (p2 - p1) / 2, t = Math.sqrt(n / max);
  const c = nt.has(a) && nt.has(b) ? '#0e6b63' : !nt.has(a) && !nt.has(b) ? '#d9962b' : '#8a8a4a';
  return `<path d="M${p1} ${base} A${r} ${Math.min(r, 375)} 0 0 1 ${p2} ${base}" fill="none" stroke="${c}" stroke-opacity="${0.15 + 0.6 * t}" stroke-width="${1 + 1.6 * t}"/>`;
}).join('');
const html = `<html><body style="margin:0;background:#fff;font-family:Georgia,serif">
<svg width="${W}" height="630" viewBox="0 0 ${W} 630">${arcs}<line x1="${pad}" y1="${base}" x2="${W - pad}" y2="${base}" stroke="#1c1d1f" stroke-width="3"/>
<text x="600" y="92" text-anchor="middle" font-size="76" font-weight="700" fill="#1c1d1f">Elos da Palavra</text>
<text x="600" y="140" text-anchor="middle" font-size="30" fill="#5d6461" font-family="system-ui,sans-serif">Leia a Bíblia e descubra as conexões entre as passagens</text>
<text x="600" y="605" text-anchor="middle" font-size="22" fill="#0e6b63" font-family="system-ui,sans-serif">grátis e sem cadastro, no celular e no computador</text></svg></body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: W, height: 630 } });
  await p.setContent(html);
  await p.screenshot({ path: path.join(__dirname, '../public/og.jpg'), type: 'jpeg', quality: 82 });
  await b.close();
  console.log('og.jpg ok');
})();
