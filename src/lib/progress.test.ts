import { bestStreak, countEvent, currentStreak, dayKey, emptyProgress, normalize, recordConnection, recordDiscovery, recordReading, SESSION_GAP_MS, toggleFavorite } from './progress';

const day = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();

describe('sequência de dias', () => {
  it('conta dias seguidos até hoje ou ontem, sem punir', () => {
    const days = ['2026-12-20', '2026-12-21', '2026-12-22'];
    expect(currentStreak(days, day(2026, 12, 22))).toBe(3);
    expect(currentStreak(days, day(2026, 12, 23))).toBe(3); // ainda vale até o fim de hoje
    expect(currentStreak(days, day(2026, 12, 25))).toBe(0);
    expect(bestStreak(days)).toBe(3);
  });
  it('atravessa virada de mês e ano', () => {
    expect(currentStreak(['2026-12-31', '2027-01-01'], day(2027, 1, 1))).toBe(2);
    expect(bestStreak(['2026-02-28', '2026-03-01'])).toBe(2);
  });
});

describe('leitura, sessões e conquistas', () => {
  it('primeira leitura desbloqueia conquista uma única vez', () => {
    let s = recordReading(emptyProgress(), { book: 'HEB', chapter: 7 }, day(2026, 12, 26, 9));
    const t = s.achievements['primeira-leitura'];
    expect(t).toBeTruthy();
    s = recordReading(s, { book: 'HEB', chapter: 8 }, day(2026, 12, 26, 9) + 1000);
    expect(s.achievements['primeira-leitura']).toBe(t);
    expect(s.sessions).toBe(1);
    expect(s.days).toEqual(['2026-12-26']);
    expect(s.lastReading).toMatchObject({ book: 'HEB', chapter: 8 });
  });
  it('nova sessão só depois de 30 minutos sem atividade', () => {
    const t0 = day(2026, 12, 26, 9);
    let s = recordReading(emptyProgress(), { book: 'GEN', chapter: 1 }, t0);
    s = recordReading(s, { book: 'GEN', chapter: 2 }, t0 + SESSION_GAP_MS - 1);
    expect(s.sessions).toBe(1);
    s = recordReading(s, { book: 'GEN', chapter: 3 }, t0 + 2 * SESSION_GAP_MS + 10);
    expect(s.sessions).toBe(2);
  });
  it('conexões repetidas não contam de novo', () => {
    let s = recordConnection(emptyProgress(), 'HEB.7.1', 'GEN.14.18', 1);
    s = recordConnection(s, 'HEB.7.1', 'GEN.14.18', 2);
    s = recordConnection(s, 'HEB.7.1', 'GEN.14.18', 3);
    expect(s.connections).toHaveLength(1);
    expect(s.achievements['primeira-conexao']).toBe(1);
  });
  it('favoritar e desfavoritar', () => {
    let s = toggleFavorite(emptyProgress(), 'JOH.3.16', 5);
    expect(s.favorites.map((f) => f.key)).toEqual(['JOH.3.16']);
    expect(s.achievements['primeiro-favorito']).toBe(5);
    s = toggleFavorite(s, 'JOH.3.16', 6);
    expect(s.favorites).toHaveLength(0);
    expect(s.achievements['primeiro-favorito']).toBe(5); // conquista não some
  });
  it('sete dias seguidos', () => {
    let s = emptyProgress();
    for (let d = 1; d <= 7; d++) s = recordReading(s, { book: 'PSA', chapter: d }, day(2027, 1, d));
    expect(s.achievements['sete-dias']).toBeTruthy();
    s = recordDiscovery(s, 'cordeiro', day(2027, 1, 7, 11));
    s = recordDiscovery(s, 'cordeiro', day(2027, 1, 7, 12));
    expect(s.discoveries).toEqual(['cordeiro']);
    expect(Object.keys(s.achievements).sort()).toEqual(["primeira-descoberta", "primeira-leitura", "sete-dias"]);
  });
  it('dados antigos ou estragados não quebram', () => {
    expect(normalize(null).sessions).toBe(0);
    expect(normalize({ days: ['2026-01-01', '2026-01-01', 3], favorites: [{}, { key: 'GEN.1.1', at: 1 }] })).toMatchObject({ days: ['2026-01-01'], favorites: [{ key: 'GEN.1.1' }] });
    expect(countEvent(emptyProgress(), 'mapa_aberto').events.mapa_aberto).toBe(1);
    expect(dayKey(day(2026, 3, 9))).toBe('2026-03-09');
  });
});
