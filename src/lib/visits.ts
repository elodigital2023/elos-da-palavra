/**
 * Contador simples de visitas (só números, sem cookies e sem dados pessoais).
 * Usa o Abacus (abacus.jasoncameron.dev): serviço grátis, sem conta, com CORS.
 * Chaves: "visitas" (total) e "visitas-AAAA-MM-DD" (por dia, no horário de Brasília).
 * Leitura: https://abacus.jasoncameron.dev/get/elodigital2023-elos-da-palavra/visitas
 */
export const COUNTER_BASE = 'https://abacus.jasoncameron.dev';
export const COUNTER_NS = 'elodigital2023-elos-da-palavra';

/** Data de hoje (AAAA-MM-DD) no fuso de São Paulo. */
export function dayKey(now: Date = new Date()): string {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  return `visitas-${get('year')}-${get('month')}-${get('day')}`;
}

let counted = false;

/** Conta uma visita por carregamento do app. Nunca lança erro nem bloqueia a tela. */
export function countVisit(enabled: boolean, now: Date = new Date()): void {
  if (counted || !enabled) return;
  counted = true;
  try {
    if (typeof fetch !== 'function' || (typeof navigator !== 'undefined' && navigator.webdriver)) return;
    const opts: RequestInit = { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', keepalive: true };
    for (const key of ['visitas', dayKey(now)]) {
      fetch(`${COUNTER_BASE}/hit/${COUNTER_NS}/${key}`, opts).catch(() => { /* contador fora do ar não afeta o app */ });
    }
  } catch { /* idem */ }
}

/** Só para testes. */
export function _resetVisitCounter() { counted = false; }
