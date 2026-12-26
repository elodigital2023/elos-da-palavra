// Páginas de leitura para buscadores (public/_worker.js), testadas com os dados reais.
import fs from 'node:fs';
import path from 'node:path';
import { slugify, BOOKS } from '../src/data/books';

const pub = path.resolve(__dirname, '../public');
const SITE = fs.readFileSync(path.resolve(__dirname, '../.env'), 'utf8').match(/^VITE_SITE_URL=(.+)$/m)![1].trim();
const BASE = new URL(SITE).pathname.replace(/\/$/, '');
const env = {
  ASSETS: {
    fetch: async (r: Request | URL) => {
      const u = new URL(r instanceof Request ? r.url : r.toString());
      const f = path.join(pub, u.pathname.slice(BASE.length));
      return fs.existsSync(f) && fs.statSync(f).isFile() ? new Response(fs.readFileSync(f)) : new Response('nf', { status: 404 });
    },
  },
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let worker: any;
beforeAll(async () => { worker = (await import(path.join(pub, '_worker.js'))).default; });
const get = (p: string) => worker.fetch(new Request(SITE + p), env) as Promise<Response>;

describe('páginas de leitura (SEO)', () => {
  it('capítulo com texto, título, canonical e dados estruturados', async () => {
    const r = await get('/biblia/hebreus/7/');
    expect(r.status).toBe(200);
    const h = await r.text();
    expect(h).toContain('<title>Hebreus 7 – Bíblia Livre | Elos da Palavra</title>');
    const d = h.match(/name="description" content="([^"]*)"/)![1];
    expect(d.length).toBeLessThanOrEqual(160);
    expect(h).toContain(`<link rel="canonical" href="${SITE}/biblia/hebreus/7/">`);
    expect(h).toContain('Porque este Melquisedeque, rei de Salém');
    expect(h).toContain('"@type":"Chapter"');
    expect(h).toContain(`href="${BASE}/#mapa-HEB-7-1"`);
    expect(h).toContain(`href="${BASE}/biblia/hebreus/8/"`);
    expect(h).toContain('CC BY 3.0 BR');
    expect((h.match(/class="v"/g) ?? []).length).toBe(28);
  });
  it('livro, índice e redirecionamentos', async () => {
    expect(await (await get('/biblia/salmos/')).text()).toContain('150 capítulos');
    expect(await (await get('/biblia/')).text()).toContain('Novo Testamento');
    expect((await get('/biblia/salmos')).status).toBe(301);
    expect((await get('/biblia/salmos/23')).status).toBe(301);
  });
  it('inexistentes dão 404 sem quebrar', async () => {
    expect((await get('/biblia/judas/2/')).status).toBe(404);
    expect((await get('/biblia/livro-que-nao-existe/1/')).status).toBe(404);
  });
  it('demais endereços vão para os arquivos do app', async () => {
    expect(await (await get('/robots.txt')).text()).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });
  it('todos os livros têm página e o slug do app é o mesmo do sitemap', async () => {
    const sm = fs.readFileSync(path.join(pub, 'sitemap.xml'), 'utf8');
    expect((sm.match(/<loc>/g) ?? []).length).toBe(2 + 66 + 1189);
    for (const b of BOOKS) expect(sm).toContain(`/biblia/${slugify(b.name)}/1/<`);
    expect(slugify('Cânticos')).toBe('canticos');
  });
});
