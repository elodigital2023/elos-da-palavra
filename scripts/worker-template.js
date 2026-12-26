// Páginas de leitura legíveis por buscadores em /biblia/, /biblia/<livro>/ e /biblia/<livro>/<capítulo>/.
// No GitHub Pages viram arquivos estáticos (scripts/build-pages.mjs); no Cloudflare Pages funcionam como _worker.js.
// Gerado por scripts/build-seo.mjs: não edite public/_worker.js à mão.
const SITE = '__SITE__';
const BASE = new URL(SITE).pathname.replace(/\/$/, ''); // '' ou '/elos-da-palavra' (GitHub Pages)
const BOOKS = __BOOKS__; // [id, slug, nome, sigla, testamento, capítulos]
const BY_SLUG = Object.fromEntries(BOOKS.map((b) => [b[1], b]));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shown = (t) => t.replace(/:(?=[^\s\d])/g, ': ');
const CREDIT = 'Texto bíblico: Bíblia Livre (BLIVRE), Copyright © Diego Santos, Mario Sérgio e Marco Teles, fevereiro de 2018, licença <a href="https://creativecommons.org/licenses/by/3.0/br/">CC BY 3.0 BR</a>.';

function page({ title, description, path, body, jsonld }) {
  const url = SITE + path;
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/og.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0e6b63"><link rel="icon" href="${BASE}/icons/icon.svg" type="image/svg+xml">
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>
<style>body{margin:0;font:17px/1.75 Georgia,serif;color:#1c1d1f;background:#fff}header,main,footer{max-width:720px;margin:0 auto;padding:16px}
header a,nav a,.cta{font-family:system-ui,sans-serif}a{color:#0e6b63}h1{font-size:32px;line-height:1.2;margin:8px 0 20px}
p.v{margin:0 0 .7em}sup{font:700 .6em system-ui,sans-serif;color:#0e6b63;margin-right:3px}.add{color:#5d6461}
.x{font:13px system-ui,sans-serif;margin-left:6px}nav{display:flex;justify-content:space-between;gap:12px;margin:24px 0}
.cta{display:inline-block;background:#0e6b63;color:#fff;padding:12px 18px;border-radius:12px;text-decoration:none;font-weight:600}
ul.grid{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;font-family:system-ui,sans-serif}
ul.grid a{display:block;text-align:center;padding:10px;border:1px solid #e3e7e5;border-radius:10px;text-decoration:none}
footer{font:13px/1.5 system-ui,sans-serif;color:#5d6461}</style></head>
<body><header><a href="${BASE}/">Elos da Palavra</a> · <a href="${BASE}/biblia/">Livros da Bíblia</a></header><main>${body}</main>
<footer><p>${CREDIT} Conexões: <a href="https://www.openbible.info/labs/cross-references/">OpenBible.info</a> (CC BY 4.0, adaptado). <a href="${BASE}/#sobre">Sobre e privacidade</a></p></footer></body></html>`;
}

const html = (body, status = 200) => new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });

async function chapterPage(env, req, b, c) {
  const res = await env.ASSETS.fetch(new URL(`${BASE}/data/text/${b[0]}.json`, req.url));
  if (!res.ok) return null;
  const text = await res.json();
  const verses = text[c - 1];
  if (!verses) return null;
  const name = `${b[2]} ${c}`;
  const path = `/biblia/${b[1]}/${c}/`;
  const first = shown(verses[0]).replace(/\[|\]/g, '');
  const lead = `${name} (Bíblia Livre): `;
  const room = 158 - lead.length;
  const description = lead + (first.length > room ? first.slice(0, room - 1).replace(/\s+\S*$/, '') + '…' : first);
  const body = `<h1>${esc(name)} <small style="font-size:16px;color:#5d6461">Bíblia Livre</small></h1>
${verses.map((t, i) => `<p class="v" id="v${i + 1}"><sup>${i + 1}</sup>${esc(shown(t)).replace(/\[([^\]]*)\]/g, '<span class="add">[$1]</span>')}<a class="x" href="${BASE}/#mapa-${b[0]}-${c}-${i + 1}" rel="nofollow">conexões</a></p>`).join('\n')}
<p><a class="cta" href="${BASE}/#ler-${b[0]}-${c}">Ler ${esc(name)} no app e explorar as conexões</a></p>
<nav>${c > 1 ? `<a href="${BASE}/biblia/${b[1]}/${c - 1}/">← ${esc(b[2])} ${c - 1}</a>` : '<span></span>'}<a href="${BASE}/biblia/${b[1]}/">Capítulos de ${esc(b[2])}</a>${c < b[5] ? `<a href="${BASE}/biblia/${b[1]}/${c + 1}/">${esc(b[2])} ${c + 1} →</a>` : '<span></span>'}</nav>`;
  const jsonld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Chapter', name, url: SITE + path, inLanguage: 'pt-BR', position: c, isAccessibleForFree: true,
      license: 'https://creativecommons.org/licenses/by/3.0/br/',
      isPartOf: { '@type': 'Book', name: b[2], url: `${SITE}/biblia/${b[1]}/`, isPartOf: { '@type': 'Book', name: 'Bíblia Livre (BLIVRE)', inLanguage: 'pt-BR' } } },
    crumbs([['Elos da Palavra', '/'], ['Livros da Bíblia', '/biblia/'], [b[2], `/biblia/${b[1]}/`], [name, path]]),
  ] };
  return html(page({ title: `${name} – Bíblia Livre | Elos da Palavra`, description, path, body, jsonld }));
}

function bookPage(b) {
  const path = `/biblia/${b[1]}/`;
  const body = `<h1>${esc(b[2])}</h1><p>${b[5]} ${b[5] === 1 ? 'capítulo' : 'capítulos'} na Bíblia Livre. Escolha um para ler.</p>
<ul class="grid">${Array.from({ length: b[5] }, (_, i) => `<li><a href="${BASE}/biblia/${b[1]}/${i + 1}/">${i + 1}</a></li>`).join('')}</ul>
<p><a class="cta" href="${BASE}/#livro-${b[0]}">Abrir ${esc(b[2])} no app</a></p>`;
  const jsonld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Book', name: b[2], url: SITE + path, inLanguage: 'pt-BR', isAccessibleForFree: true, isPartOf: { '@type': 'Book', name: 'Bíblia Livre (BLIVRE)' } },
    crumbs([['Elos da Palavra', '/'], ['Livros da Bíblia', '/biblia/'], [b[2], path]]),
  ] };
  return html(page({ title: `${b[2]} – Bíblia Livre | Elos da Palavra`, description: `Leia ${b[2]} na Bíblia Livre, capítulo por capítulo, e descubra as conexões com outras passagens da Bíblia.`, path, body, jsonld }));
}

function indexPage() {
  const list = (t) => BOOKS.filter((b) => b[4] === t).map((b) => `<li><a href="${BASE}/biblia/${b[1]}/">${esc(b[2])}</a></li>`).join('');
  const body = `<h1>Livros da Bíblia</h1><p>A Bíblia completa na tradução Bíblia Livre, com as conexões entre as passagens no app Elos da Palavra.</p>
<h2>Antigo Testamento</h2><ul>${list('AT')}</ul><h2>Novo Testamento</h2><ul>${list('NT')}</ul><p><a class="cta" href="${BASE}/">Abrir o Elos da Palavra</a></p>`;
  return html(page({ title: 'Livros da Bíblia – Bíblia Livre | Elos da Palavra', description: 'Os 66 livros da Bíblia na tradução Bíblia Livre, para ler capítulo por capítulo e explorar as conexões entre as passagens.', path: '/biblia/', body, jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Livros da Bíblia', url: SITE + '/biblia/', inLanguage: 'pt-BR' } }));
}

const notFound = () => html(page({ title: 'Página não encontrada | Elos da Palavra', description: 'Página não encontrada.', path: '/biblia/', body: `<h1>Página não encontrada</h1><p><a href="${BASE}/biblia/">Ver os livros da Bíblia</a></p>`, jsonld: {} }), 404);

export const _pages = { indexPage, bookPage, chapterPage, notFound, BOOKS, BASE };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.startsWith(BASE) ? url.pathname.slice(BASE.length) : url.pathname;
    const m = p.match(/^\/biblia(?:\/([a-z0-9-]+))?(?:\/([1-9]\d*))?(\/?)$/);
    if (!m) return env.ASSETS.fetch(req);
    const [, slug, cap, slash] = m;
    const canon = `${SITE}/biblia/${slug ? slug + '/' : ''}${cap ? cap + '/' : ''}`;
    if (!slash) return Response.redirect(canon, 301);
    if (!slug) return indexPage();
    const b = BY_SLUG[slug];
    if (!b) return notFound();
    if (!cap) return bookPage(b);
    const c = parseInt(cap, 10);
    if (c > b[5]) return notFound();
    return (await chapterPage(env, req, b, c)) ?? notFound();
  },
};
