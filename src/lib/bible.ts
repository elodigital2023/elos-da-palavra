// Carrega os dados estáticos (gerados por scripts/build-data.mjs) sob demanda, com cache em memória.
export interface Meta {
  translation: { id: string; name: string; license: string; credit: string; url: string };
  crossrefs: { name: string; license: string; header: string; url: string; maxPerVerse: number };
  verses: number;
  chapters: Record<string, number[]>;
  stats: Record<string, number>;
}
export type BookText = string[][]; // [capítulo][versículo]
export type XrefEntry = [string, string | null, number]; // [início, fim|null, votos]
export type BookXref = Record<string, XrefEntry[]>; // "c:v" -> entradas

const base = './data/';
const cache = new Map<string, Promise<unknown>>();

function load<T>(path: string): Promise<T> {
  let p = cache.get(path) as Promise<T> | undefined;
  if (!p) {
    p = fetch(base + path).then((r) => {
      if (!r.ok) throw new Error(`Falha ao carregar ${path} (${r.status})`);
      return r.json() as Promise<T>;
    });
    p.catch(() => cache.delete(path));
    cache.set(path, p);
  }
  return p;
}

export const getMeta = () => load<Meta>('meta.json');
export const getBookText = (book: string) => load<BookText>(`text/${book}.json`);
export const getBookXref = (book: string) => load<BookXref>(`xref/${book}.json`);

export async function getVerse(book: string, chapter: number, verse: number): Promise<string | null> {
  const t = await getBookText(book);
  return t[chapter - 1]?.[verse - 1] ?? null;
}

export async function getXrefs(book: string, chapter: number, verse: number): Promise<XrefEntry[]> {
  const x = await getBookXref(book);
  return x[`${chapter}:${verse}`] ?? [];
}
