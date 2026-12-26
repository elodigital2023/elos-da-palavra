// Gera os arquivos de SEO em public/: _worker.js (páginas de leitura), robots.txt, sitemap.xml e llms.txt.
// Rodar depois de build-data.mjs.  Uso: node scripts/build-seo.mjs [https://endereco]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const envFile = fs.readFileSync(path.join(root, '.env'), 'utf8');
const SITE = (process.argv[2] || envFile.match(/^VITE_SITE_URL=(.+)$/m)?.[1] || '').trim().replace(/\/$/, '');
if (!SITE) throw new Error('defina VITE_SITE_URL no .env');
const meta = JSON.parse(fs.readFileSync(path.join(root, 'public/data/meta.json'), 'utf8'));
const src = fs.readFileSync(path.join(root, 'src/data/books.ts'), 'utf8');
const rows = [...src.matchAll(/\['([0-9A-Z]{3})', '([0-9A-Za-z]+)', '([^']+)', '([^']+)'\]/g)];
export const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-');
const BOOKS = rows.map((m, i) => [m[1], slugify(m[3]), m[3], m[4], i < 39 ? 'AT' : 'NT', meta.chapters[m[1]].length]);
if (new Set(BOOKS.map((b) => b[1])).size !== 66) throw new Error('slugs repetidos');

const pub = (f) => path.join(root, 'public', f);
fs.writeFileSync(pub('_worker.js'), fs.readFileSync(path.join(root, 'scripts/worker-template.js'), 'utf8').replace('__SITE__', SITE).replace('__BOOKS__', JSON.stringify(BOOKS)));
fs.writeFileSync(pub('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
const urls = [`${SITE}/`, `${SITE}/biblia/`];
for (const b of BOOKS) { urls.push(`${SITE}/biblia/${b[1]}/`); for (let c = 1; c <= b[5]; c++) urls.push(`${SITE}/biblia/${b[1]}/${c}/`); }
fs.writeFileSync(pub('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(pub('llms.txt'), `# Elos da Palavra

> Leitor gratuito da Bíblia em português (tradução Bíblia Livre) com um mapa interativo das referências cruzadas entre as passagens. Sem cadastro; o progresso fica no aparelho da pessoa.

- Texto bíblico: Bíblia Livre (BLIVRE), edição Textus Receptus, licença CC BY 3.0 BR (Diego Santos, Mario Sérgio e Marco Teles, 2018).
- Referências cruzadas: OpenBible.info (CC BY 4.0), adaptadas: até ${meta.crossrefs.maxPerVerse} por versículo, as mais votadas. A fonte não classifica nem explica as conexões, e o app não inventa nenhuma.
- ${meta.verses.toLocaleString('pt-BR')} versículos, 66 livros, ${meta.stats.kept.toLocaleString('pt-BR')} conexões.

## Páginas
- [Início, com o gráfico de arcos entre os livros](${SITE}/)
- [Livros da Bíblia em texto](${SITE}/biblia/): cada capítulo em ${SITE}/biblia/<livro>/<capítulo>/ (ex.: ${SITE}/biblia/hebreus/7/)
- [Sobre, créditos e privacidade](${SITE}/#sobre)
`);
console.log(`SEO: ${urls.length} URLs no sitemap, site ${SITE}`);
