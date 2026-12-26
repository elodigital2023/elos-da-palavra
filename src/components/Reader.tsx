import { useEffect, useMemo, useRef, useState } from 'react';
import { BOOKS, BOOK_BY_ID, slugify } from '../data/books';
import { getBookText, getBookXref, getMeta } from '../lib/bible';
import { recordReading, toggleFavorite } from '../lib/progress';
import { formatRef, parseRefKey, refKey } from '../lib/refs';
import { go, toHash } from '../lib/router';
import { useApp, useAsync } from '../state';
import { VerseText } from './VerseText';
import { SITE, onPublicSite } from '../config';

type LerRoute = { name: 'ler'; book: string; chapter: number; verse?: number; verseEnd?: number };

export async function shareText(title: string, text: string, url: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (navigator.share) { await navigator.share({ title, text, url }); return 'shared'; }
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return 'failed';
  }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); return 'copied'; } catch { return 'failed'; }
}

export function Reader({ route }: { route: LerRoute }) {
  const { book } = route;
  const b = BOOK_BY_ID[book];
  const { progress, update, track, trail, mapJump, showToast } = useApp();
  const text = useAsync(() => getBookText(book), [book]);
  const xref = useAsync(() => getBookXref(book), [book]);
  const meta = useAsync(getMeta, []);
  const chapters = text.data?.length ?? 0;
  const chapter = route.chapter;
  const verses = text.data?.[chapter - 1];
  const [selected, setSelected] = useState<number | null>(null);
  const primaryBtn = useRef<HTMLButtonElement>(null);
  const lastTapped = useRef<HTMLElement | null>(null);
  const verseOk = !route.verse || !verses || route.verse <= verses.length;
  const hl = useMemo(() => {
    if (!route.verse) return new Set<number>();
    const end = route.verseEnd && route.verseEnd >= route.verse ? route.verseEnd : route.verse;
    return new Set(Array.from({ length: end - route.verse + 1 }, (_, i) => route.verse! + i));
  }, [route.verse, route.verseEnd]);
  const recorded = useRef(false);

  // ao chegar com um versículo na rota, ele fica destacado, mas o painel de ações só abre no toque
  useEffect(() => { setSelected(null); }, [route.verse, route.chapter]);

  // registra a leitura quando o capítulo abre de fato
  useEffect(() => {
    if (!verses || recorded.current) return;
    recorded.current = true;
    update((s, now) => recordReading(s, { book, chapter, verse: route.verse && route.verse <= verses.length ? route.verse : undefined }, now));
    track('leitura_iniciada');
    document.title = `${b.name} ${chapter} · Elos da Palavra`;
  }, [verses, book, chapter, route.verse, update, track, b.name]);

  // leva até o versículo pedido
  useEffect(() => {
    if (verses && route.verse && route.verse <= verses.length) {
      requestAnimationFrame(() => document.getElementById(`v${route.verse}`)?.scrollIntoView({ block: 'center' }));
    }
  }, [verses, route.verse]);

  const sel = selected && verses && selected <= verses.length ? selected : null;
  const selKey = sel ? refKey({ book, chapter, verse: sel }) : null;
  const isFav = !!selKey && progress.favorites.some((f) => f.key === selKey);
  const nConn = sel ? xref.data?.[`${chapter}:${sel}`]?.length ?? 0 : 0;

  const choose = (v: number, el?: HTMLElement) => {
    setSelected(v === selected ? null : v);
    if (v !== selected) {
      lastTapped.current = el ?? null;
      update((s, now) => ({ ...s, lastReading: { book, chapter, verse: v, at: now } }));
    }
  };

  // painel aberto: foco no botão principal, Esc fecha, e o versículo não fica escondido atrás do painel
  useEffect(() => {
    if (!sel) return;
    primaryBtn.current?.focus({ preventScroll: true });
    const el = document.getElementById(`v${sel}`);
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 260 || r.top < 70) el.scrollIntoView({ block: 'center' });
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setSelected(null); lastTapped.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sel]);

  const prev = chapter > 1 ? { book, chapter: chapter - 1 } : (() => {
    const i = BOOKS.findIndex((x) => x.id === book);
    const pb = BOOKS[i - 1];
    return pb && meta.data ? { book: pb.id, chapter: meta.data.chapters[pb.id].length } : null;
  })();
  const next = chapter < chapters ? { book, chapter: chapter + 1 } : (() => {
    const i = BOOKS.findIndex((x) => x.id === book);
    const nb = BOOKS[i + 1];
    return nb ? { book: nb.id, chapter: 1 } : null;
  })();

  const share = async () => {
    if (!sel || !verses) return;
    const r = { book, chapter, verse: sel };
    // no site publicado, compartilha a página de leitura (com prévia nas redes); fora dele, o link do app
    const url = onPublicSite()
      ? `${SITE}/biblia/${slugify(b.name)}/${chapter}/#v${sel}`
      : `${location.href.split('#')[0]}${toHash({ name: 'ler', book, chapter, verse: sel })}`;
    const res = await shareText(formatRef(r), `“${verses[sel - 1]}” — ${formatRef(r)} (Bíblia Livre, CC BY 3.0 BR)`, url);
    track('referencia_compartilhada');
    showToast(res === 'shared' ? 'Referência compartilhada' : res === 'copied' ? 'Referência copiada' : `Não foi possível compartilhar. Referência: ${formatRef(r)}`);
  };

  // "Voltar ao mapa" só no capítulo que foi aberto a partir do mapa
  const fromMap = mapJump === `${book}-${chapter}` && trail.length > 0 ? parseRefKey(trail[trail.length - 1]) : null;

  return (
    <div className={`reader${sel ? ' has-sheet' : ''}`}>
      <div className="reader-head">
        <a className="back" href={toHash({ name: 'livro', book })}>← {b.name}</a>
        {fromMap && <a className="btn small" href={toHash({ name: 'mapa', ...fromMap })}>← Voltar ao mapa</a>}
      </div>
      <h1 className="chapter-title"><a href={toHash({ name: 'livro', book })}>{b.name}</a> <span>{chapter}</span></h1>

      {text.loading && <p className="muted center">Carregando o capítulo…</p>}
      {text.error && <p className="error center">Não foi possível carregar este livro. Verifique a conexão e tente de novo.</p>}
      {text.data && !verses && <p className="error center">Este capítulo não existe em {b.name}. <a href={toHash({ name: 'livro', book })}>Ver os capítulos</a></p>}
      {verses && !verseOk && <p className="note center">{b.name} {chapter} tem {verses.length} versículos; o versículo {route.verse} não existe.</p>}

      {verses && (
        <article className="scripture" lang="pt-BR" aria-label={`${b.name} capítulo ${chapter}`}>
          {verses.map((t, i) => {
            const v = i + 1;
            return (
              <span
                key={v}
                id={`v${v}`}
                className={`verse${sel === v ? ' sel' : ''}${hl.has(v) ? ' hl' : ''}${progress.favorites.some((f) => f.key === `${book}.${chapter}.${v}`) ? ' fav' : ''}`}
                role="button"
                tabIndex={0}
                aria-pressed={sel === v}
                data-testid={`verso-${v}`}
                onClick={(e) => choose(v, e.currentTarget)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(v, e.currentTarget); } }}
              >
                <sup>{v}</sup><VerseText text={t} />{' '}
              </span>
            );
          })}
        </article>
      )}

      {verses && (
        <nav className="chapter-nav" aria-label="Capítulos">
          {prev ? <a className="btn" href={toHash({ name: 'ler', ...prev })}>← {BOOK_BY_ID[prev.book].abbr} {prev.chapter}</a> : <span />}
          {next ? <a className="btn" href={toHash({ name: 'ler', ...next })}>{BOOK_BY_ID[next.book].abbr} {next.chapter} →</a> : <span />}
        </nav>
      )}
      <p className="credit">Texto: Bíblia Livre (BLIVRE), CC BY 3.0 BR. <a href="#sobre">Créditos</a></p>

      {sel && (
        <div className="sheet" role="region" aria-label={`Ações para ${formatRef({ book, chapter, verse: sel })}`}>
          <div className="sheet-ref">{formatRef({ book, chapter, verse: sel })}</div>
          <div className="sheet-actions">
            <button ref={primaryBtn} type="button" className="btn primary" onClick={() => go({ name: 'mapa', book, chapter, verse: sel })} disabled={nConn === 0}>
              {nConn ? `Explorar conexões (${nConn})` : 'Sem conexões para este versículo'}
            </button>
            <button type="button" className="btn" aria-pressed={isFav} onClick={() => { update((s, now) => toggleFavorite(s, selKey!, now)); showToast(isFav ? 'Removido dos favoritos' : 'Guardado nos favoritos'); }}>
              {isFav ? '★ Favorito' : '☆ Favoritar'}
            </button>
            <button type="button" className="btn" onClick={share}>Compartilhar</button>
          </div>
          <button type="button" className="sheet-close" aria-label="Fechar" onClick={() => { setSelected(null); lastTapped.current?.focus(); }}>×</button>
        </div>
      )}
    </div>
  );
}
