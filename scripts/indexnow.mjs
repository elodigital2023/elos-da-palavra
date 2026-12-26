// Avisa os buscadores que usam IndexNow (Bing, Yandex, Seznam, Naver e outros) sobre as URLs do sitemap.
// Rodar depois que o site publicado já mostra o arquivo de chave. Uso: node scripts/indexnow.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const keyFile = fs.readdirSync(path.join(root, 'public')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('arquivo de chave do IndexNow não encontrado em public/');
const key = keyFile.replace('.txt', '');
const sitemap = fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const site = urlList[0].replace(/\/$/, '');
const body = { host: new URL(site).host, key, keyLocation: `${site}/${keyFile}`, urlList };
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
});
console.log(`IndexNow: ${res.status} ${res.statusText} (${urlList.length} URLs)`);
console.log(await res.text());
if (!res.ok) process.exit(1);
