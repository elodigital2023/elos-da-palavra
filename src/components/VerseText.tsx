import type { ReactNode } from 'react';

/**
 * Mostra o texto bíblico sem mudar nenhuma palavra:
 * - palavras entre colchetes (acrescentadas pelos tradutores) aparecem em tom mais claro;
 * - quando a fonte junta o título do salmo ao texto sem espaço ("Davi:O SENHOR"), só se acrescenta o espaço.
 */
export function displayText(t: string): string {
  return t.replace(/:(?=[^\s\d])/g, ': ');
}

export function VerseText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const s = displayText(text);
  const re = /\[([^\]]*)\]/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(<span key={i++} className="add" title="Palavra acrescentada pelos tradutores">[{m[1]}]</span>);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return <>{out}</>;
}
