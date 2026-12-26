import { useEffect } from 'react';
import { BOOK_BY_ID } from '../data/books';
import { ACHIEVEMENTS, bestStreak, currentStreak, toggleFavorite } from '../lib/progress';
import { formatRef, parseRefKey } from '../lib/refs';
import { toHash } from '../lib/router';
import { useApp, useAsync } from '../state';
import { getVerse } from '../lib/bible';
import { displayText } from './VerseText';

function FavItem({ k }: { k: string }) {
  const { update } = useApp();
  const r = parseRefKey(k);
  const t = useAsync(() => (r ? getVerse(r.book, r.chapter, r.verse) : Promise.resolve(null)), [k]);
  if (!r) return null;
  return (
    <li>
      <a href={toHash({ name: 'ler', ...r })}><b>{formatRef(r)}</b><span>{t.data ? displayText(t.data) : ''}</span></a>
      <button type="button" className="btn small" onClick={() => update((s, now) => toggleFavorite(s, k, now))} aria-label={`Remover ${formatRef(r)} dos favoritos`}>Remover</button>
    </li>
  );
}

const HINTS: Record<string, string> = {
  'primeira-leitura': 'Abra um capítulo para ler.',
  'primeiro-favorito': 'Toque num versículo e escolha Favoritar.',
  'primeira-conexao': 'Abra o mapa de um versículo e toque numa conexão.',
  'primeira-descoberta': 'Explore a descoberta do dia.',
  'sete-dias': 'Leia em sete dias seguidos.',
};

export function ProgressView({ focus }: { focus: 'progresso' | 'favoritos' }) {
  const { progress, ready, storeKind } = useApp();
  const now = Date.now();
  const streak = currentStreak(progress.days, now);
  const best = bestStreak(progress.days);
  const last = progress.lastReading;

  useEffect(() => {
    if (focus === 'favoritos') document.getElementById('favoritos')?.scrollIntoView();
  }, [focus]);

  return (
    <div className="page progress">
      <h1>Meu progresso</h1>
      {!ready && <p className="muted">Carregando…</p>}

      <div className="stats">
        <div><b data-testid="streak">{streak}</b><span>{streak === 1 ? 'dia seguido' : 'dias seguidos'}</span></div>
        <div><b data-testid="sessions">{progress.sessions}</b><span>{progress.sessions === 1 ? 'sessão de leitura' : 'sessões de leitura'}</span></div>
        <div><b data-testid="connections">{progress.connections.length}</b><span>{progress.connections.length === 1 ? 'conexão explorada' : 'conexões exploradas'}</span></div>
        <div><b>{progress.days.length}</b><span>{progress.days.length === 1 ? 'dia com leitura' : 'dias com leitura'}</span></div>
      </div>
      {best > streak && <p className="muted">Sua maior sequência foi de {best} dias. Cada dia de leitura conta, sem pressa.</p>}

      <section className="card">
        <h2>Última leitura</h2>
        {last
          ? <p><a href={toHash({ name: 'ler', book: last.book, chapter: last.chapter, verse: last.verse })} data-testid="ultima-leitura">{BOOK_BY_ID[last.book].name} {last.chapter}{last.verse ? ':' + last.verse : ''}</a></p>
          : <p className="muted">Você ainda não abriu nenhum capítulo. <a href="#ler-GEN-1">Comece por Gênesis 1</a> ou <a href="#livros">escolha um livro</a>.</p>}
      </section>

      <section className="card">
        <h2>Conquistas</h2>
        <ul className="achievements">
          {ACHIEVEMENTS.map((a) => {
            const at = progress.achievements[a.id];
            return (
              <li key={a.id} className={at ? 'on' : ''} data-testid={`conquista-${a.id}`} data-unlocked={at ? 'sim' : 'nao'}>
                <span className="medal" aria-hidden="true">{at ? '✓' : ''}</span>
                <div><b>{a.title}</b><span>{at ? a.desc : HINTS[a.id]}</span></div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card" id="favoritos">
        <h2>Favoritos</h2>
        {progress.favorites.length === 0
          ? <p className="muted">Toque num versículo durante a leitura e escolha Favoritar para guardá-lo aqui.</p>
          : <><ul className="favs">{progress.favorites.map((f) => <FavItem key={f.key} k={f.key} />)}</ul><p className="credit">Texto: Bíblia Livre (CC BY 3.0 BR)</p></>}
      </section>

      <p className="note">
        Seu progresso fica guardado só neste aparelho e neste navegador{storeKind === 'memory' ? ' (este navegador não permitiu guardar, por exemplo numa aba anônima: o progresso some ao fechar)' : ''}. Ele não é sincronizado entre aparelhos.
      </p>
    </div>
  );
}
