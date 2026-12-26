// Gera os dados estáticos do app a partir das fontes licenciadas.
// Uso: node scripts/build-data.mjs <bliv-tr_vpl.txt> <cross_references.txt>
// Saída: public/data/{meta.json, text/<LIVRO>.json, xref/<LIVRO>.json}
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const [vplPath, xrefPath] = process.argv.slice(2);
if (!vplPath || !xrefPath) { console.error('uso: build-data.mjs <vpl> <xref>'); process.exit(1); }

// Lê a tabela de livros do código TypeScript (sem depender de compilador).
const booksSrc = fs.readFileSync(path.join(root, 'src/data/books.ts'), 'utf8');
const rows = [...booksSrc.matchAll(/\['([0-9A-Z]{3})', '([0-9A-Za-z]+)', '([^']+)', '([^']+)'\]/g)];
const BOOKS = rows.map((m, i) => ({ id: m[1], osis: m[2], name: m[3], abbr: m[4], testament: i < 39 ? 'AT' : 'NT' }));
if (BOOKS.length !== 66) throw new Error('tabela de livros com ' + BOOKS.length);
const byOsis = Object.fromEntries(BOOKS.map((b) => [b.osis, b]));

// 1) Texto bíblico
const text = {}; // id -> [[v1, v2...], ...]
let verseCount = 0;
for (let line of fs.readFileSync(vplPath, 'utf8').split(/\r?\n/)) {
  line = line.replace(/^\uFEFF/, '');
  if (!line.trim()) continue;
  const m = line.match(/^([0-9A-Z]{3}) (\d+):(\d+) (.*)$/);
  if (!m) throw new Error('linha inesperada: ' + line.slice(0, 60));
  const [, id, c, v, t] = m;
  if (!text[id]) text[id] = [];
  const ch = (text[id][+c - 1] ||= []);
  if (ch.length !== +v - 1) throw new Error(`versículo fora de ordem ${id} ${c}:${v}`);
  const clean = t.trim();
  if (!clean) throw new Error(`versículo vazio ${id} ${c}:${v}`);
  ch.push(clean);
  verseCount++;
}
for (const b of BOOKS) if (!text[b.id]) throw new Error('livro ausente ' + b.id);

const exists = (id, c, v) => !!text[id]?.[c - 1]?.[v - 1];

// 2) Referências cruzadas (OpenBible)
const parseOsis = (s) => {
  const m = s.match(/^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)$/);
  if (!m || !byOsis[m[1]]) return null;
  return { id: byOsis[m[1]].id, c: +m[2], v: +m[3] };
};
const MAX_PER_VERSE = 15;
const stats = { lines: 0, kept: 0, invalid: 0, nonPositive: 0, duplicate: 0, self: 0, capped: 0 };
const xref = {}; // id -> { "c:v": [[toRef, toEndRef|null, votes], ...] }
const seen = new Set();
const lines = fs.readFileSync(xrefPath, 'utf8').split(/\r?\n/);
const header = lines.shift();
for (const line of lines) {
  if (!line.trim()) continue;
  stats.lines++;
  const [from, to, votesS] = line.split('\t');
  const votes = parseInt(votesS, 10);
  const f = parseOsis(from);
  const [toA, toB] = to.split('-');
  const t1 = parseOsis(toA);
  const t2 = toB ? parseOsis(toB) : null;
  if (!f || !t1 || (toB && !t2) || !exists(f.id, f.c, f.v) || !exists(t1.id, t1.c, t1.v) || (t2 && !exists(t2.id, t2.c, t2.v))) { stats.invalid++; continue; }
  if (!(votes > 0)) { stats.nonPositive++; continue; }
  if (f.id === t1.id && f.c === t1.c && f.v === t1.v) { stats.self++; continue; }
  const key = `${f.id}.${f.c}.${f.v}>${t1.id}.${t1.c}.${t1.v}${t2 ? '-' + t2.id + '.' + t2.c + '.' + t2.v : ''}`;
  if (seen.has(key)) { stats.duplicate++; continue; }
  seen.add(key);
  const book = (xref[f.id] ||= {});
  (book[`${f.c}:${f.v}`] ||= []).push([`${t1.id}.${t1.c}.${t1.v}`, t2 ? `${t2.id}.${t2.c}.${t2.v}` : null, votes]);
}
for (const id of Object.keys(xref)) {
  for (const k of Object.keys(xref[id])) {
    const arr = xref[id][k].sort((a, b) => b[2] - a[2]);
    if (arr.length > MAX_PER_VERSE) { stats.capped += arr.length - MAX_PER_VERSE; arr.length = MAX_PER_VERSE; }
    stats.kept += arr.length;
  }
}

// 3) Escreve
const out = path.join(root, 'public/data');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'text'), { recursive: true });
fs.mkdirSync(path.join(out, 'xref'), { recursive: true });
for (const b of BOOKS) {
  fs.writeFileSync(path.join(out, 'text', b.id + '.json'), JSON.stringify(text[b.id]));
  fs.writeFileSync(path.join(out, 'xref', b.id + '.json'), JSON.stringify(xref[b.id] || {}));
}
// 4) Arcos por livro (landing): quantas conexões ligam cada par de livros diferentes, nos dois sentidos
const pairCount = {};
for (const id of Object.keys(xref)) {
  for (const list of Object.values(xref[id])) {
    for (const [to] of list) {
      const tb = to.split('.')[0];
      if (tb === id) continue;
      const k = [id, tb].sort((x, y) => BOOKS.findIndex((b) => b.id === x) - BOOKS.findIndex((b) => b.id === y)).join('|');
      pairCount[k] = (pairCount[k] || 0) + 1;
    }
  }
}
const ARCS_MAX = 420;
const arcs = Object.entries(pairCount).sort((a, b) => b[1] - a[1]).map(([k, n]) => [...k.split('|'), n]); // todos os pares; a tela desenha os ARCS_MAX maiores
fs.writeFileSync(path.join(out, 'arcs.json'), JSON.stringify({ books: BOOKS.map((b) => [b.id, text[b.id].reduce((n, ch) => n + ch.length, 0)]), arcs, draw: ARCS_MAX }));

const meta = {
  translation: { id: 'BLIVRE', name: 'Bíblia Livre (edição Textus Receptus)', license: 'CC BY 3.0 BR',
    credit: 'Bíblia Livre (BLIVRE), Copyright © Diego Santos, Mario Sérgio e Marco Teles, fevereiro de 2018. Licença Creative Commons Atribuição 3.0 Brasil.',
    url: 'https://sites.google.com/site/biblialivre/' },
  crossrefs: { name: 'OpenBible.info Cross References', license: 'CC BY 4.0', header: header.split('\t').pop(),
    url: 'https://www.openbible.info/labs/cross-references/', maxPerVerse: MAX_PER_VERSE },
  verses: verseCount,
  chapters: Object.fromEntries(BOOKS.map((b) => [b.id, text[b.id].map((ch) => ch.length)])),
  stats,
};
fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify(meta));
console.log(JSON.stringify({ verses: verseCount, ...stats }, null, 1));
