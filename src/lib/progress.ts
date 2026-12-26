import { BOOK_BY_ID } from '../data/books';
import { parseRefKey } from './refs';

// Regras de progresso e gamificação leve. Funções puras: recebem o estado e devolvem um novo.
export interface ReadingPos { book: string; chapter: number; verse?: number; at: number }
export interface Favorite { key: string; at: number } // key = refKey, ex.: "HEB.7.1"

export type AchievementId = 'primeira-leitura' | 'primeiro-favorito' | 'primeira-conexao' | 'primeira-descoberta' | 'sete-dias';

export interface ProgressState {
  version: 1;
  lastReading?: ReadingPos;
  favorites: Favorite[];
  days: string[]; // dias com leitura, "AAAA-MM-DD" no horário local, sem repetição
  sessions: number;
  lastActivityAt?: number;
  connections: string[]; // conexões abertas, únicas: "HEB.7.1>GEN.14.18"
  discoveries: string[]; // descobertas exploradas, únicas
  achievements: Partial<Record<AchievementId, number>>;
  events: Record<string, number>; // contadores locais de uso (não saem do aparelho)
  savedAt?: number; // quando foi gravado pela última vez
}

export const ACHIEVEMENTS: { id: AchievementId; title: string; desc: string }[] = [
  { id: 'primeira-leitura', title: 'Primeira leitura', desc: 'Você abriu o primeiro capítulo.' },
  { id: 'primeiro-favorito', title: 'Primeiro favorito', desc: 'Você guardou um versículo para reler.' },
  { id: 'primeira-conexao', title: 'Primeira conexão', desc: 'Você seguiu uma passagem ligada a outra.' },
  { id: 'primeira-descoberta', title: 'Primeira jornada de descoberta', desc: 'Você explorou uma descoberta do dia.' },
  { id: 'sete-dias', title: 'Sete dias de leitura', desc: 'Você leu em sete dias seguidos.' },
];

export const SESSION_GAP_MS = 30 * 60 * 1000;

export function emptyProgress(): ProgressState {
  return { version: 1, favorites: [], days: [], sessions: 0, connections: [], discoveries: [], achievements: {}, events: {} };
}

/** Garante a forma do estado lido do aparelho (dados antigos ou corrompidos não quebram o app). */
export function normalize(s: unknown): ProgressState {
  const e = emptyProgress();
  if (!s || typeof s !== 'object') return e;
  const o = s as Partial<ProgressState>;
  const arr = <T,>(v: unknown, f: (x: unknown) => boolean) => (Array.isArray(v) ? (v.filter(f) as T[]) : []);
  return {
    version: 1,
    lastReading: o.lastReading && BOOK_BY_ID[o.lastReading.book] && (o.lastReading.chapter as number) >= 1 ? o.lastReading : undefined,
    favorites: arr<Favorite>(o.favorites, (x) => !!x && typeof (x as Favorite).key === 'string' && !!parseRefKey((x as Favorite).key)),
    days: [...new Set(arr<string>(o.days, (x) => typeof x === 'string'))].sort(),
    sessions: Number.isFinite(o.sessions) ? Math.max(0, o.sessions as number) : 0,
    lastActivityAt: typeof o.lastActivityAt === 'number' ? o.lastActivityAt : undefined,
    connections: [...new Set(arr<string>(o.connections, (x) => typeof x === 'string'))],
    discoveries: [...new Set(arr<string>(o.discoveries, (x) => typeof x === 'string'))],
    achievements: o.achievements && typeof o.achievements === 'object' ? { ...o.achievements } : {},
    events: o.events && typeof o.events === 'object' ? { ...o.events } : {},
    savedAt: typeof o.savedAt === 'number' ? o.savedAt : undefined,
  };
}

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function prevDay(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d - 1, 12).getTime());
}

/** Sequência atual: dias seguidos terminando hoje (ou ontem, se hoje ainda não leu). */
export function currentStreak(days: string[], now: number): number {
  const set = new Set(days);
  let k = dayKey(now);
  if (!set.has(k)) k = prevDay(k);
  let n = 0;
  while (set.has(k)) { n++; k = prevDay(k); }
  return n;
}

export function bestStreak(days: string[]): number {
  const sorted = [...new Set(days)].sort();
  let best = 0, run = 0, prev = '';
  for (const d of sorted) {
    run = prev && prevDay(d) === prev ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

function unlock(s: ProgressState, id: AchievementId, now: number) {
  if (!s.achievements[id]) s.achievements[id] = now;
}

function checkAchievements(s: ProgressState, now: number) {
  if (s.lastReading) unlock(s, 'primeira-leitura', now);
  if (s.favorites.length) unlock(s, 'primeiro-favorito', now);
  if (s.connections.length) unlock(s, 'primeira-conexao', now);
  if (s.discoveries.length) unlock(s, 'primeira-descoberta', now);
  if (bestStreak(s.days) >= 7) unlock(s, 'sete-dias', now);
}

function touch(s: ProgressState, now: number) {
  if (!s.lastActivityAt || now - s.lastActivityAt > SESSION_GAP_MS) s.sessions += 1;
  s.lastActivityAt = now;
}

const clone = (s: ProgressState): ProgressState => normalize(JSON.parse(JSON.stringify(s)));

/** Abriu um capítulo para ler. Conta o dia, a sessão e guarda a posição. */
export function recordReading(state: ProgressState, pos: Omit<ReadingPos, 'at'>, now: number): ProgressState {
  const s = clone(state);
  s.lastReading = { ...pos, at: now };
  const k = dayKey(now);
  if (!s.days.includes(k)) s.days = [...s.days, k].sort();
  touch(s, now);
  checkAchievements(s, now);
  return s;
}

export function toggleFavorite(state: ProgressState, key: string, now: number): ProgressState {
  const s = clone(state);
  const i = s.favorites.findIndex((f) => f.key === key);
  if (i >= 0) s.favorites.splice(i, 1);
  else s.favorites.unshift({ key, at: now });
  checkAchievements(s, now);
  return s;
}

/** Seguiu uma conexão. Repetir a mesma conexão não conta de novo. */
export function recordConnection(state: ProgressState, from: string, to: string, now: number): ProgressState {
  const s = clone(state);
  const k = `${from}>${to}`;
  if (!s.connections.includes(k)) s.connections.push(k);
  touch(s, now);
  checkAchievements(s, now);
  return s;
}

export function recordDiscovery(state: ProgressState, id: string, now: number): ProgressState {
  const s = clone(state);
  if (!s.discoveries.includes(id)) s.discoveries.push(id);
  touch(s, now);
  checkAchievements(s, now);
  return s;
}

/** Contador local de uso, para os indicadores do MVP. Nada sai do aparelho. */
export function countEvent(state: ProgressState, name: string): ProgressState {
  const s = clone(state);
  s.events[name] = (s.events[name] ?? 0) + 1;
  return s;
}
