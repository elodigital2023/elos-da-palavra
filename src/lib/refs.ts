import { BOOK_BY_ID, BOOKS } from '../data/books';

/** Uma referência a um versículo, opcionalmente um intervalo. */
export interface Ref {
  book: string; // código de 3 letras (HEB)
  chapter: number;
  verse: number;
  end?: { book: string; chapter: number; verse: number };
}

/** "HEB.7.1" ou "GEN.14.18-GEN.14.20" */
export function parseRefKey(key: string): Ref | null {
  const [a, b] = key.split('-');
  const pa = parsePoint(a);
  if (!pa) return null;
  if (b) {
    const pb = parsePoint(b);
    if (!pb) return null;
    return { ...pa, end: pb };
  }
  return pa;
}

function parsePoint(s: string): Ref | null {
  const m = /^([0-9A-Z]{3})\.(\d+)\.(\d+)$/.exec(s ?? '');
  if (!m || !BOOK_BY_ID[m[1]]) return null;
  return { book: m[1], chapter: +m[2], verse: +m[3] };
}

export function refKey(r: Ref): string {
  const a = `${r.book}.${r.chapter}.${r.verse}`;
  return r.end ? `${a}-${r.end.book}.${r.end.chapter}.${r.end.verse}` : a;
}

/** Formata para leitura humana: "Gênesis 14:18-20", ou com siglas: "Gn 14:18-20". */
export function formatRef(r: Ref, short = false): string {
  const b = BOOK_BY_ID[r.book];
  const name = short ? b.abbr : b.name;
  let s = `${name} ${r.chapter}:${r.verse}`;
  if (r.end) {
    if (r.end.book !== r.book) s += ` – ${formatRef(r.end, short)}`;
    else if (r.end.chapter !== r.chapter) s += `–${r.end.chapter}:${r.end.verse}`;
    else if (r.end.verse !== r.verse) s += `-${r.end.verse}`;
  }
  return s;
}

export function bookIndex(id: string): number {
  return BOOKS.findIndex((b) => b.id === id);
}

export function sameVerse(a: Ref, b: Ref): boolean {
  return a.book === b.book && a.chapter === b.chapter && a.verse === b.verse;
}
