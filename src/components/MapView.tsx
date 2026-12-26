import { useEffect, useMemo, useRef, useState } from 'react';
import { BOOK_BY_ID } from '../data/books';
import { getBookText, getXrefs, type XrefEntry } from '../lib/bible';
import { recordConnection } from '../lib/progress';
import { formatRef, parseRefKey, refKey, type Ref } from '../lib/refs';
import { go, toHash } from '../lib/router';
import { useApp, useAsync } from '../state';
import { displayText } from './VerseText';

type MapaRoute = { name: 'mapa'; book: string; chapter: number; verse: number };
const STEP = 5;

interface Node { key: string; ref: Ref; votes: number; label: string; full: string }

/** Texto de uma referência (um versículo ou um intervalo curto). Nunca gera texto: só lê a base. */
export async function passageText(r: Ref, maxVerses = 4): Promise<string> {
  const t = await getBookText(r.book);
  const ch = t[r.chapter - 1] ?? [];
  const endV = r.end && r.end.book === r.book && r.end.chapter === r.chapter ? r.end.verse : r.end ? ch.length : r.verse;
  const parts: string[] = [];
  for (let v = r.verse; v <= endV && parts.length < maxVerses; v++) if (ch[v - 1]) parts.push(ch[v - 1]);
  const more = endV - r.verse + 1 > maxVerses || (r.end && r.end.chapter !== r.chapter);
  return displayText(parts.join(' ')) + (more ? ' …' : '');
}

function toNode([a, b, votes]: XrefEntry): Node | null {
  const ref = parseRefKey(b ? `${a}-${b}` : a);
  if (!ref) return null;
  return { key: refKey(ref), ref, votes, label: formatRef(ref, true), full: formatRef(ref) };
}

export function MapView({ route }: { route: MapaRoute }) {
  const center: Ref = { book: route.book, chapter: route.chapter, verse: route.verse };
  const centerKey = refKey(center);
  const { update, track, trail, setTrail, setMapJump } = useApp();
  const panel = useRef<HTMLElement>(null);
  const xrefs = useAsync(() => getXrefs(center.book, center.chapter, center.verse), [centerKey]);
  const centerText = useAsync(() => passageText(center), [centerKey]);
  const missing = centerText.data === '';
  // passagem inexistente não entra no caminho da exploração
  useEffect(() => { if (missing && trail.includes(centerKey)) setTrail(trail.filter((k) => k !== centerKey)); }, [missing, trail, centerKey, setTrail]);
  const [shown, setShown] = useState(STEP);
  const [selected, setSelected] = useState<string | null>(null);
  const [mode, setMode] = useState<'mapa' | 'lista'>('mapa');
  const [previews, setPreviews] = useState<Record<string, string>>({});

  // caminho de exploração: entra pelo centro atual, ou volta a um ponto anterior
  useEffect(() => {
    const i = trail.indexOf(centerKey);
    if (i === -1) setTrail(trail.length && trail[trail.length - 1] !== centerKey && pendingFrom === trail[trail.length - 1] ? [...trail, centerKey] : [centerKey]);
    else if (i < trail.length - 1) setTrail(trail.slice(0, i + 1));
    pendingFrom = null;
    setShown(STEP); setSelected(null);
    track('mapa_aberto');
    document.title = `Conexões de ${formatRef(center)} · Elos da Palavra`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centerKey]);

  const all = useMemo(() => (xrefs.data ?? []).map(toNode).filter((n): n is Node => !!n), [xrefs.data]);
  const nodes = all.slice(0, shown);
  // o desenho usa a largura real da tela, para os rótulos ficarem legíveis no celular
  const box = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(640);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth || 640));
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode, all.length]);

  useEffect(() => {
    let alive = true;
    nodes.filter((n) => !(n.key in previews)).forEach((n) => {
      passageText(n.ref, 3).then((t) => alive && setPreviews((p) => ({ ...p, [n.key]: t })), () => alive && setPreviews((p) => ({ ...p, [n.key]: '' })));
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes.map((n) => n.key).join('|')]);

  const select = (n: Node) => {
    setSelected(n.key);
    // leva o painel da conexão para a tela, se ele estiver fora da vista
    requestAnimationFrame(() => {
      const el = panel.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight - 120 || r.bottom < 80) el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    update((s, now) => recordConnection(s, centerKey, n.key, now));
    track('conexao_explorada');
  };
  const sel = nodes.find((n) => n.key === selected) ?? null;
  const origin = trail.length ? parseRefKey(trail[0]) : null;
  const maxVotes = Math.max(1, ...all.map((n) => n.votes));

  // geometria: até 8 nós num anel; acima disso, dois anéis alternados
  const narrow = boxW < 560;
  const W = Math.max(320, Math.min(760, boxW)), H = narrow ? (nodes.length > 8 ? 640 : nodes.length > 5 ? 540 : 460) : (nodes.length > 8 ? 520 : 440), cx = W / 2, cy = H / 2;
  const rx = W / 2 - 58, ry = H / 2 - 58;
  const pos = nodes.map((_, i) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / nodes.length;
    const k = nodes.length > 8 ? (i % 2 ? 0.58 : 1) : 1;
    return { x: cx + Math.cos(ang) * rx * k, y: cy + Math.sin(ang) * ry * k };
  });

  return (
    <div className="page map-page">
      <div className="trail" aria-label="Caminho da exploração">
        {trail.map((k, i) => {
          const r = parseRefKey(k);
          if (!r) return null;
          return (
            <span key={k}>
              {i > 0 && <span className="sep" aria-hidden="true">›</span>}
              {k === centerKey ? <b>{formatRef(r, true)}</b> : <a href={toHash({ name: 'mapa', book: r.book, chapter: r.chapter, verse: r.verse })}>{formatRef(r, true)}</a>}
            </span>
          );
        })}
        {origin && trail.length > 1 && (
          <button type="button" className="btn small" onClick={() => { setTrail([trail[0]]); go({ name: 'mapa', book: origin.book, chapter: origin.chapter, verse: origin.verse }); }}>Voltar ao início ({formatRef(origin, true)})</button>
        )}
      </div>

      <header className="map-center">
        <h1>Conexões de {formatRef(center)}</h1>
        {!missing && <p className="center-text" lang="pt-BR">{centerText.data ?? (centerText.error ? 'Não foi possível carregar o texto.' : 'Carregando…')}</p>}
        {!missing && <a className="back" href={toHash({ name: 'ler', ...center })}>Ler {BOOK_BY_ID[center.book].name} {center.chapter}</a>}
      </header>

      {xrefs.loading && <p className="muted">Carregando conexões…</p>}
      {xrefs.error && <p className="error">Não foi possível carregar as conexões. Verifique a conexão e tente de novo.</p>}
      {missing && <p className="empty">Esta passagem não existe. <a href={toHash({ name: 'livro', book: center.book })}>Ver os capítulos de {BOOK_BY_ID[center.book].name}</a></p>}
      {!missing && xrefs.data && all.length === 0 && <p className="empty">Não encontramos conexões para este versículo.</p>}

      {!missing && all.length > 0 && (
        <>
          <div className="seg" role="tablist" aria-label="Forma de ver">
            <button role="tab" aria-selected={mode === 'mapa'} onClick={() => setMode('mapa')}>Mapa</button>
            <button role="tab" aria-selected={mode === 'lista'} onClick={() => setMode('lista')}>Lista</button>
          </div>

          {mode === 'mapa' && (
            <div ref={box}>
            <svg className="map" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Mapa com ${nodes.length} conexões de ${formatRef(center)}`}>
              {nodes.map((n, i) => {
                const p = pos[i];
                const mx = (cx + p.x) / 2, my = (cy + p.y) / 2;
                const dx = p.x - cx, dy = p.y - cy;
                const qx = mx - dy * 0.18, qy = my + dx * 0.18;
                return <path key={'e' + n.key} d={`M${cx} ${cy} Q${qx} ${qy} ${p.x} ${p.y}`} className={`edge${selected === n.key ? ' on' : ''}`} strokeWidth={1.2 + (n.votes / maxVotes) * 3} />;
              })}
              <g className="node center" aria-hidden="true">
                <circle cx={cx} cy={cy} r={34} />
                <text x={cx} y={cy + 5} textAnchor="middle">{formatRef(center, true)}</text>
              </g>
              {nodes.map((n, i) => {
                const p = pos[i];
                const nt = BOOK_BY_ID[n.ref.book].testament;
                return (
                  <g
                    key={n.key}
                    className={`node ${nt === 'AT' ? 'at' : 'nt'}${selected === n.key ? ' on' : ''}`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={selected === n.key}
                    aria-label={`${n.full}, ${nt === 'AT' ? 'Antigo' : 'Novo'} Testamento`}
                    data-testid={`no-${n.key}`}
                    onClick={() => select(n)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(n); } }}
                  >
                    <rect className="hit" x={p.x - (narrow ? 40 : 50)} y={p.y > cy ? p.y - 18 : p.y - 38} width={narrow ? 80 : 100} height={56} rx={12} />
                    <circle cx={p.x} cy={p.y} r={selected === n.key ? 15 : 12} />
                    <text x={p.x} y={p.y + (p.y > cy ? 32 : -22)} textAnchor="middle">{n.label}</text>
                  </g>
                );
              })}
            </svg>
            </div>
          )}
          {mode === 'mapa' && <p className="legend"><span><i className="dot at" /> Antigo Testamento</span><span><i className="dot nt" /> Novo Testamento</span><span>Linha mais grossa: mais votos no OpenBible.info</span></p>}

          {sel && (
            <section ref={panel} className="conn-panel" aria-live="polite" aria-label={`Conexão com ${sel.full}`}>
              <h2>{sel.full}</h2>
              <p className="center-text" lang="pt-BR">{previews[sel.key] ?? 'Carregando…'}</p>
              <p className="votes">{sel.votes} {sel.votes === 1 ? 'voto' : 'votos'} de leitores no OpenBible.info para esta conexão.</p>
              <div className="row">
                <a className="btn primary" onClick={() => setMapJump(`${sel.ref.book}-${sel.ref.chapter}`)} href={toHash({ name: 'ler', book: sel.ref.book, chapter: sel.ref.chapter, verse: sel.ref.verse, verseEnd: sel.ref.end && sel.ref.end.chapter === sel.ref.chapter ? sel.ref.end.verse : undefined })}>Ler passagem</a>
                <button type="button" className="btn" onClick={() => { pendingFrom = centerKey; go({ name: 'mapa', book: sel.ref.book, chapter: sel.ref.chapter, verse: sel.ref.verse }); }}>Explorar a partir daqui</button>
              </div>
            </section>
          )}

          {mode === 'lista' && (
            <ol className="conn-list">
              {nodes.map((n) => (
                <li key={n.key}>
                  <button type="button" aria-pressed={selected === n.key} onClick={() => select(n)} data-testid={`item-${n.key}`}>
                    <span className={`dot ${BOOK_BY_ID[n.ref.book].testament === 'AT' ? 'at' : 'nt'}`} aria-hidden="true" />
                    <b>{n.full}</b>
                    <span className="snip">{previews[n.key] ?? ''}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}

          <div className="row more">
            <span className="muted">Mostrando {nodes.length} de {all.length} conexões</span>
            {shown < all.length && <button type="button" className="btn small" onClick={() => setShown((s) => s + STEP)}>Mostrar mais</button>}
          </div>
        </>
      )}
      <p className="credit">A fonte não classifica nem explica as conexões; o app não inventa nenhuma. Conexões: OpenBible.info (CC BY 4.0, adaptado). Texto: Bíblia Livre (CC BY 3.0 BR).</p>
    </div>
  );
}

// de onde veio a última "explorar a partir daqui", para o caminho crescer em vez de recomeçar
let pendingFrom: string | null = null;
