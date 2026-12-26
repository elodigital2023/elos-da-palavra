import { useEffect, useMemo, useRef, useState } from 'react';
import { BOOK_BY_ID, BOOKS } from '../data/books';
import { toHash } from '../lib/router';
import { useAsync } from '../state';

interface ArcsData { books: [string, number][]; arcs: [string, string, number][]; draw: number }
const loadArcs = (() => {
  let p: Promise<ArcsData> | null = null;
  return (): Promise<ArcsData> => (p ??= fetch('./data/arcs.json').then((r) => { if (!r.ok) throw new Error('arcos'); return r.json() as Promise<ArcsData>; }));
})();

/** Gráfico de arcos por livro: cada arco liga dois livros; quanto mais conexões, mais forte o arco. */
export function ArcsHero() {
  const data = useAsync<ArcsData>(loadArcs, []);
  const [sel, setSel] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setW(el.clientWidth || 640));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = Math.max(190, Math.min(330, Math.round(w * 0.48)));
  const base = H - 30;
  const geo = useMemo(() => {
    if (!data.data) return null;
    const total = data.data.books.reduce((n, [, v]) => n + v, 0);
    // larguras proporcionais aos versículos, com mínimo para os livros curtos, e tudo cabendo na tela
    const pad = 6, gap = w < 500 ? 0.4 : 0.6, minW = 1.4;
    const usable = w - pad * 2 - gap * 65;
    const raw = data.data.books.map(([, v]) => (v / total) * usable);
    const small = raw.filter((r) => r < minW).length;
    const bigSum = raw.filter((r) => r >= minW).reduce((a, b) => a + b, 0);
    const k = (usable - small * minW) / bigSum;
    let x = pad;
    const pos: Record<string, { x0: number; x1: number; c: number }> = {};
    data.data.books.forEach(([id], i) => {
      const bw = raw[i] < minW ? minW : raw[i] * k;
      pos[id] = { x0: x, x1: x + bw, c: x + bw / 2 };
      x += bw + gap;
    });
    const max = data.data.arcs[0]?.[2] ?? 1;
    return { pos, max };
  }, [data.data, w]);

  const partners = useMemo(() => {
    if (!sel || !data.data) return [];
    return data.data.arcs.filter(([a, b]) => a === sel || b === sel).map(([a, b, n]) => ({ id: a === sel ? b : a, n })).slice(0, 5);
  }, [sel, data.data]);
  const selTotal = useMemo(() => (sel && data.data ? data.data.arcs.reduce((n, [a, b, c]) => (a === sel || b === sel ? n + c : n), 0) : 0), [sel, data.data]);

  const pick = (clientX: number) => {
    if (!geo || !box.current) return;
    const x = clientX - box.current.getBoundingClientRect().left;
    let best: string | null = null, bd = Infinity;
    for (const [id, p] of Object.entries(geo.pos)) {
      const d = x < p.x0 ? p.x0 - x : x > p.x1 ? x - p.x1 : 0;
      if (d < bd) { bd = d; best = id; }
    }
    if (best) setSel(best === sel ? null : best);
  };

  const labels = ['GEN', 'PSA', 'ISA', 'MAT', 'ACT', 'REV'];

  return (
    <section className="arcs-hero" aria-label="Conexões entre os livros da Bíblia">
      <div ref={box} className="arcs-box">
        {data.error && <p className="muted">Não foi possível carregar o gráfico.</p>}
        {geo && data.data && (
          <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} onClick={(e) => pick(e.clientX)} role="img" aria-label="Arcos ligando os livros da Bíblia que se citam e se aludem">
            {data.data.arcs.slice(0, data.data.draw).map(([a, b, n]) => {
              const pa = geo.pos[a].c, pb = geo.pos[b].c;
              const r = Math.abs(pb - pa) / 2;
              const on = sel && (a === sel || b === sel);
              const t = n / geo.max;
              return (
                <path
                  key={a + b}
                  d={`M${Math.min(pa, pb)} ${base} A${r} ${Math.min(r, base - 8)} 0 0 1 ${Math.max(pa, pb)} ${base}`}
                  className={`arc ${BOOK_BY_ID[a].testament === BOOK_BY_ID[b].testament ? BOOK_BY_ID[a].testament.toLowerCase() : 'x'}${on ? ' on' : ''}`}
                  strokeOpacity={sel ? (on ? 0.35 + 0.65 * Math.sqrt(t) : 0.05) : 0.12 + 0.6 * Math.sqrt(t)}
                  strokeWidth={on ? 1 + 2.2 * Math.sqrt(t) : 0.8 + 1.4 * Math.sqrt(t)}
                />
              );
            })}
            {BOOKS.map((b) => {
              const p = geo.pos[b.id];
              return <rect key={b.id} x={p.x0} y={base + 3} width={p.x1 - p.x0} height={sel === b.id ? 12 : 8} className={`seg ${b.testament.toLowerCase()}${sel === b.id ? ' on' : ''}`} />;
            })}
            {(sel ? [sel] : labels).map((id) => (
              <text key={id} x={Math.min(Math.max(geo.pos[id].c, 16), w - 16)} y={base + 26} textAnchor="middle" className="seg-label">{BOOK_BY_ID[id].abbr}</text>
            ))}
          </svg>
        )}
      </div>
      <div className="arcs-pick">
        <label htmlFor="livro-arcos">Escolha um livro</label>
        <select id="livro-arcos" value={sel ?? ''} onChange={(e) => setSel(e.target.value || null)}>
          <option value="">Toque no gráfico ou escolha aqui</option>
          {BOOKS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      </div>
      <div aria-live="polite">{sel && (
        <div className="arcs-panel">
          <p><b>{BOOK_BY_ID[sel].name}</b> tem {selTotal.toLocaleString('pt-BR')} conexões com outros livros. Mais ligado a:</p>
          <ul>{partners.map((p) => <li key={p.id}><a href={toHash({ name: 'livro', book: p.id })}>{BOOK_BY_ID[p.id].name}</a> <span className="muted">{p.n.toLocaleString('pt-BR')}</span></li>)}</ul>
          <a className="btn small" href={toHash({ name: 'livro', book: sel })}>Ler {BOOK_BY_ID[sel].name}</a>
        </div>
      )}</div>
    </section>
  );
}
