// Gera as páginas estáticas de leitura (GitHub Pages) em dist/biblia, a partir do mesmo código do _worker.js.
// Rodar depois de "vite build".
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');
const w = await import(pathToFileURL(path.join(dist, '_worker.js')).href);
const { BOOKS, BASE } = w._pages;
const env = { ASSETS: { fetch: async (u) => {
  const p = new URL(u.toString()).pathname.slice(BASE.length);
  const f = path.join(dist, p);
  return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response('', { status: 404 });
} } };
const write = async (rel, resPromise) => {
  const res = await resPromise;
  if (res.status !== 200) throw new Error(`${rel}: ${res.status}`);
  const f = path.join(dist, rel, 'index.html');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, await res.text());
};
const origin = 'https://exemplo.invalid' + BASE;
let n = 0;
await write('biblia', Promise.resolve(w._pages.indexPage())); n++;
for (const b of BOOKS) {
  await write(`biblia/${b[1]}`, Promise.resolve(w._pages.bookPage(b))); n++;
  for (let c = 1; c <= b[5]; c++) { await write(`biblia/${b[1]}/${c}`, w._pages.chapterPage(env, new Request(origin + '/'), b, c)); n++; }
}
fs.writeFileSync(path.join(dist, '404.html'), await w._pages.notFound().text());
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log(`páginas estáticas: ${n}`);
