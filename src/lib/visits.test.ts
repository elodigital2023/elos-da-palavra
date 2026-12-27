import { afterEach, describe, expect, it, vi } from 'vitest';
import { countVisit, dayKey, _resetVisitCounter, COUNTER_NS } from './visits';

describe('contador de visitas', () => {
  afterEach(() => { vi.unstubAllGlobals(); _resetVisitCounter(); });

  it('usa a data de São Paulo na chave do dia', () => {
    // 02:00 UTC de 1º de janeiro ainda é 31 de dezembro em Brasília
    expect(dayKey(new Date('2027-01-01T02:00:00Z'))).toBe('visitas-2026-12-31');
    expect(dayKey(new Date('2026-12-27T16:00:00Z'))).toBe('visitas-2026-12-27');
  });

  it('conta total e dia uma única vez por carregamento', () => {
    const f = vi.fn(() => Promise.resolve(new Response('{}')));
    vi.stubGlobal('fetch', f);
    countVisit(true, new Date('2026-12-27T16:00:00Z'));
    countVisit(true);
    expect(f).toHaveBeenCalledTimes(2);
    const urls = f.mock.calls.map((c) => String((c as unknown[])[0]));
    expect(urls[0]).toContain(`/hit/${COUNTER_NS}/visitas`);
    expect(urls[1]).toContain(`/hit/${COUNTER_NS}/visitas-2026-12-27`);
  });

  it('não conta fora do site publicado e não quebra se a rede falhar', () => {
    const f = vi.fn(() => Promise.reject(new Error('offline')));
    vi.stubGlobal('fetch', f);
    countVisit(false);
    expect(f).not.toHaveBeenCalled();
    expect(() => countVisit(true)).not.toThrow();
  });
});
