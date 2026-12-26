import { BOOKS, BOOK_BY_ID } from '../data/books';
import { getMeta } from '../lib/bible';
import { toHash } from '../lib/router';
import { useAsync } from '../state';

export function BookPicker() {
  return (
    <div className="page">
      <h1>Livros</h1>
      {(['AT', 'NT'] as const).map((t) => (
        <section key={t}>
          <h2 className="section-title">{t === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'}</h2>
          <ul className="book-grid">
            {BOOKS.filter((b) => b.testament === t).map((b) => (
              <li key={b.id}>
                <a href={toHash({ name: 'livro', book: b.id })} data-testid={`livro-${b.id}`}>
                  <span className="abbr">{b.abbr}</span>
                  <span className="name">{b.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function ChapterPicker({ book }: { book: string }) {
  const meta = useAsync(getMeta, []);
  const b = BOOK_BY_ID[book];
  const n = meta.data?.chapters[book]?.length ?? 0;
  return (
    <div className="page">
      <a className="back" href="#livros">← Livros</a>
      <h1>{b.name}</h1>
      {meta.loading && <p className="muted">Carregando…</p>}
      {meta.error && <p className="error">Não foi possível carregar os capítulos. Verifique a conexão e tente de novo.</p>}
      {n > 0 && (
        <>
          <p className="muted">{n} {n === 1 ? 'capítulo' : 'capítulos'}. Escolha um para ler.</p>
          <ul className="chapter-grid">
            {Array.from({ length: n }, (_, i) => (
              <li key={i}><a href={toHash({ name: 'ler', book, chapter: i + 1 })} aria-label={`${b.name} capítulo ${i + 1}`}>{i + 1}</a></li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
