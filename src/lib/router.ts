import { BOOK_BY_ID } from '../data/books';

// Rotas no hash, só com letras, números e hífens (ex.: #ler-HEB-7-1), para funcionar
// igual na homologação e na publicação, e permitir guardar ou enviar o link.
export type Route =
  | { name: 'inicio' }
  | { name: 'livros' }
  | { name: 'livro'; book: string }
  | { name: 'ler'; book: string; chapter: number; verse?: number; verseEnd?: number }
  | { name: 'mapa'; book: string; chapter: number; verse: number }
  | { name: 'descoberta'; id?: string }
  | { name: 'progresso' }
  | { name: 'favoritos' }
  | { name: 'sobre' };

export function parseHash(hash: string): Route {
  const h = decodeURIComponent(hash.replace(/^#/, ''));
  const p = h.split('-');
  const book = p[1];
  const ok = book && BOOK_BY_ID[book];
  switch (p[0]) {
    case 'livros': return { name: 'livros' };
    case 'livro': return ok ? { name: 'livro', book } : { name: 'livros' };
    case 'ler': {
      if (!ok) return { name: 'livros' };
      const chapter = Math.max(1, parseInt(p[2], 10) || 1);
      const verse = p[3] ? parseInt(p[3], 10) || undefined : undefined;
      const verseEnd = p[4] ? parseInt(p[4], 10) || undefined : undefined;
      return { name: 'ler', book, chapter, verse, verseEnd };
    }
    case 'mapa': {
      if (!ok) return { name: 'livros' };
      return { name: 'mapa', book, chapter: parseInt(p[2], 10) || 1, verse: parseInt(p[3], 10) || 1 };
    }
    case 'descoberta': return { name: 'descoberta', id: p.slice(1).join('-') || undefined };
    case 'progresso': return { name: 'progresso' };
    case 'favoritos': return { name: 'favoritos' };
    case 'sobre': return { name: 'sobre' };
    default: return { name: 'inicio' };
  }
}

export function toHash(r: Route): string {
  switch (r.name) {
    case 'inicio': return '#inicio';
    case 'livros': return '#livros';
    case 'livro': return `#livro-${r.book}`;
    case 'ler': return `#ler-${r.book}-${r.chapter}${r.verse ? '-' + r.verse : ''}${r.verse && r.verseEnd && r.verseEnd !== r.verse ? '-' + r.verseEnd : ''}`;
    case 'mapa': return `#mapa-${r.book}-${r.chapter}-${r.verse}`;
    case 'descoberta': return r.id ? `#descoberta-${r.id}` : '#descoberta';
    default: return `#${r.name}`;
  }
}

export function go(r: Route) {
  const h = toHash(r);
  if (location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = h;
}
