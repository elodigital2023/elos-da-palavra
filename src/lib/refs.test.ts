import { formatRef, parseRefKey, refKey } from './refs';
import { parseHash, toHash } from './router';

describe('referências', () => {
  it('lê e formata versículo e intervalo', () => {
    const r = parseRefKey('GEN.14.18-GEN.14.20')!;
    expect(formatRef(r)).toBe('Gênesis 14:18-20');
    expect(formatRef(r, true)).toBe('Gn 14:18-20');
    expect(refKey(r)).toBe('GEN.14.18-GEN.14.20');
    expect(formatRef(parseRefKey('HEB.7.1')!)).toBe('Hebreus 7:1');
    expect(formatRef(parseRefKey('HEB.2.17-HEB.3.1')!)).toBe('Hebreus 2:17–3:1');
  });
  it('rejeita referências inválidas', () => {
    expect(parseRefKey('XXX.1.1')).toBeNull();
    expect(parseRefKey('GEN.a.1')).toBeNull();
    expect(parseRefKey('')).toBeNull();
  });
});

describe('rotas', () => {
  it('ida e volta', () => {
    for (const h of ['#inicio', '#livros', '#livro-1SA', '#ler-HEB-7', '#ler-HEB-7-1', '#ler-GEN-14-18-20', '#mapa-HEB-7-1', '#descoberta-cordeiro', '#progresso', '#sobre']) {
      expect(toHash(parseHash(h))).toBe(h);
    }
  });
  it('hash desconhecido ou livro inválido não quebra', () => {
    expect(parseHash('#qualquer').name).toBe('inicio');
    expect(parseHash('#ler-XYZ-1').name).toBe('livros');
    expect(parseHash('').name).toBe('inicio');
  });
});
