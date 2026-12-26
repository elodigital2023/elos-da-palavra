// Integridade da base bíblica e das referências (Teste 8 do PRD).
import fs from 'node:fs';
import path from 'node:path';
import { BOOKS } from '../src/data/books';
import { DISCOVERIES } from '../src/data/discoveries';
import { FEATURED } from '../src/data/featured';
import { parseRefKey } from '../src/lib/refs';

const dir = path.resolve(__dirname, '../public/data');
const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
const text: Record<string, string[][]> = {};
const xref: Record<string, Record<string, [string, string | null, number][]>> = {};
for (const b of BOOKS) {
  text[b.id] = JSON.parse(fs.readFileSync(path.join(dir, 'text', `${b.id}.json`), 'utf8'));
  xref[b.id] = JSON.parse(fs.readFileSync(path.join(dir, 'xref', `${b.id}.json`), 'utf8'));
}
const exists = (k: string) => {
  const r = parseRefKey(k);
  if (!r) return false;
  const ok = (b: string, c: number, v: number) => !!text[b]?.[c - 1]?.[v - 1];
  return ok(r.book, r.chapter, r.verse) && (!r.end || ok(r.end.book, r.end.chapter, r.end.verse));
};

describe('base bíblica', () => {
  it('66 livros, 1.189 capítulos e 31.102 versículos', () => {
    expect(BOOKS).toHaveLength(66);
    expect(Object.values(text).reduce((n, b) => n + b.length, 0)).toBe(1189);
    expect(Object.values(text).flat(2)).toHaveLength(31102);
    expect(meta.verses).toBe(31102);
  });
  it('nenhum versículo vazio', () => {
    for (const b of BOOKS) for (const ch of text[b.id]) for (const v of ch) expect(v.trim().length).toBeGreaterThan(0);
  });
  it('contagens conhecidas', () => {
    expect(text.PSA).toHaveLength(150);
    expect(text.PSA[118]).toHaveLength(176);
    expect(text.GEN).toHaveLength(50);
    expect(text.REV).toHaveLength(22);
    expect(text.HEB[6]).toHaveLength(28);
  });
  it('texto confere com a página oficial do eBible (Hebreus 7:1, conferido em 26/12/2026)', () => {
    expect(text.HEB[6][0]).toBe('Porque este Melquisedeque, rei de Salém, sacerdote do Deus Altíssimo, o qual se encontrou com Abraão, que estava retornando da matança dos reis, e o abençoou;');
  });
});

describe('referências cruzadas', () => {
  it('todas apontam para versículos que existem, sem duplicidade nem autorreferência', () => {
    let total = 0;
    const errs: string[] = [];
    for (const b of BOOKS) {
      for (const [cv, list] of Object.entries(xref[b.id])) {
        const [c, v] = cv.split(':').map(Number);
        if (!text[b.id][c - 1]?.[v - 1]) errs.push(`origem inexistente ${b.id} ${cv}`);
        const keys = new Set<string>();
        if (list.length > meta.crossrefs.maxPerVerse) errs.push(`acima do limite ${b.id} ${cv}`);
        list.forEach(([a, e, votes], i) => {
          const k = e ? `${a}-${e}` : a;
          if (!exists(k)) errs.push(`destino inexistente ${k}`);
          if (!(votes > 0)) errs.push(`votos ${k}`);
          if (a === `${b.id}.${c}.${v}`) errs.push(`autorreferência ${k}`);
          if (keys.has(k)) errs.push(`duplicada ${b.id} ${cv} ${k}`);
          if (i > 0 && list[i - 1][2] < votes) errs.push(`ordem ${b.id} ${cv}`);
          keys.add(k);
          total++;
        });
      }
    }
    expect(errs.slice(0, 10)).toEqual([]);
    expect(total).toBe(meta.stats.kept);
  }, 60000);
  it('Hebreus 7:1 traz as mesmas conexões da OpenBible oficial (conferido em 26/12/2026)', () => {
    const got = xref.HEB['7:1'].map(([a, e]) => (e ? `${a}-${e}` : a));
    expect(got).toHaveLength(14);
    expect(got[0]).toBe('GEN.14.18-GEN.14.20');
    expect(got).toEqual(expect.arrayContaining(['HEB.6.20', 'MIC.6.6', 'PSA.57.2', 'MAR.5.7', 'ACT.16.17']));
  });
});

describe('conteúdo editorial', () => {
  it('descobertas têm referências válidas e ligadas pela base', () => {
    expect(DISCOVERIES.length).toBeGreaterThanOrEqual(7);
    for (const d of DISCOVERIES) {
      expect(exists(d.main)).toBe(true);
      expect(d.related.length).toBeLessThanOrEqual(3);
      for (const r of d.related) {
        expect(exists(r)).toBe(true);
        const m = parseRefKey(d.main)!, t = parseRefKey(r)!;
        // qualquer versículo do intervalo relacionado ligado ao principal, em qualquer sentido
        const endV = t.end && t.end.chapter === t.chapter ? t.end.verse : t.verse;
        const inRange = (a: string) => Array.from({ length: endV - t.verse + 1 }, (_, i) => `${t.book}.${t.chapter}.${t.verse + i}`).includes(a.split('-')[0]);
        const fwd = (xref[m.book][`${m.chapter}:${m.verse}`] ?? []).some(([a]) => inRange(a));
        const back = Array.from({ length: endV - t.verse + 1 }, (_, i) => xref[t.book][`${t.chapter}:${t.verse + i}`] ?? []).some((l) => l.some(([a]) => a === `${m.book}.${m.chapter}.${m.verse}`));
        expect(fwd || back, `${d.id}: ${d.main} ↔ ${r}`).toBe(true);
      }
    }
    expect(new Set(DISCOVERIES.map((d) => d.id)).size).toBe(DISCOVERIES.length);
  });
  it('versículos em destaque existem', () => {
    for (const k of FEATURED) expect(exists(k)).toBe(true);
  });
});
