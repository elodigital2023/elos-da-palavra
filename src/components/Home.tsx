import { useApp, useAsync } from '../state';
import { getVerse } from '../lib/bible';
import { formatRef, parseRefKey } from '../lib/refs';
import { toHash } from '../lib/router';
import { featuredOfDay } from '../data/featured';
import { discoveryOfDay } from '../data/discoveries';
import { currentStreak } from '../lib/progress';
import { BOOK_BY_ID } from '../data/books';
import { Logo } from './Header';
import { VerseText } from './VerseText';
import { ArcsHero } from './ArcsHero';
import { InstallButton } from './InstallButton';

export function Home() {
  const { progress } = useApp();
  const now = Date.now();
  const featKey = featuredOfDay(now);
  const feat = parseRefKey(featKey)!;
  const verse = useAsync(() => getVerse(feat.book, feat.chapter, feat.verse), [featKey]);
  const disc = discoveryOfDay(now);
  const last = progress.lastReading;
  const startHref = last ? toHash({ name: 'ler', book: last.book, chapter: last.chapter, verse: last.verse }) : toHash({ name: 'ler', book: 'GEN', chapter: 1 });
  const streak = currentStreak(progress.days, now);

  return (
    <div className="home">
      <section className="hero landing">
        <Logo size={40} />
        <h1>Elos da Palavra</h1>
        <p className="tagline">Leia uma passagem. Descubra suas conexões. Explore a Bíblia como uma grande história.</p>
        <ArcsHero />
        <div className="cta">
          <a className="btn primary" href={startHref}>{last ? 'Continuar a ler' : 'Começar a ler'}</a>
          <a className="btn" href={toHash({ name: 'mapa', book: feat.book, chapter: feat.chapter, verse: feat.verse })}>Explorar conexões</a>
          <InstallButton />
        </div>
        {last && <p className="resume">Você parou em {BOOK_BY_ID[last.book].name} {last.chapter}{last.verse ? ':' + last.verse : ''}.</p>}
      </section>

      <section className="intro" aria-labelledby="sobre-curto">
        <h2 id="sobre-curto">Por que o Elos da Palavra existe</h2>
        <p>A Bíblia foi escrita ao longo de séculos, e mesmo assim as passagens conversam entre si: um salmo volta num evangelho, uma promessa a Abraão reaparece nas cartas de Paulo. Cada arco acima é uma dessas ligações.</p>
        <p>O Elos da Palavra nasceu para tornar a leitura mais interessante: você lê um versículo e vê, num toque, onde a mesma ideia aparece em outras partes da Bíblia. São mais de 278 mil conexões, do Gênesis ao Apocalipse. É grátis, sem cadastro, e funciona no celular e no computador.</p>
      </section>

      <section className="card featured" aria-labelledby="dest">
        <h2 id="dest">Versículo em destaque</h2>
        <blockquote>
          {verse.loading ? <span className="muted">Carregando…</span> : verse.error ? <span className="muted">Não foi possível carregar o versículo.</span> : <p>{verse.data ? <VerseText text={verse.data} /> : null}</p>}
          <footer><a href={toHash({ name: 'ler', book: feat.book, chapter: feat.chapter, verse: feat.verse })}>{formatRef(feat)}</a> <span className="tr">Bíblia Livre</span></footer>
        </blockquote>
      </section>

      <section className="card discovery-teaser" aria-labelledby="desc">
        <h2 id="desc">Descoberta do dia</h2>
        <p className="question">{disc.question}</p>
        <a className="btn small" href={toHash({ name: 'descoberta', id: disc.id })}>Descobrir</a>
      </section>

      <a className="progress-strip" href="#progresso">
        {streak > 0 ? <span><b>{streak}</b> {streak === 1 ? 'dia seguido' : 'dias seguidos'}</span> : <span>Comece sua sequência hoje</span>}
        <span><b>{progress.connections.length}</b> {progress.connections.length === 1 ? 'conexão explorada' : 'conexões exploradas'}</span>
        <span className="go">Meu progresso</span>
      </a>
    </div>
  );
}
