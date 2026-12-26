import { useEffect, useState } from 'react';
import { DISCOVERIES, discoveryOfDay } from '../data/discoveries';
import { recordDiscovery } from '../lib/progress';
import { formatRef, parseRefKey, type Ref } from '../lib/refs';
import { toHash } from '../lib/router';
import { useApp } from '../state';
import { passageText } from './MapView';

function lerHash(r: Ref) {
  return toHash({ name: 'ler', book: r.book, chapter: r.chapter, verse: r.verse, verseEnd: r.end && r.end.chapter === r.chapter ? r.end.verse : undefined });
}

export function DiscoveryView({ id }: { id?: string }) {
  const today = discoveryOfDay(Date.now());
  const found = DISCOVERIES.find((x) => x.id === id);
  const d = found ?? today;
  const { update, track } = useApp();
  const main = parseRefKey(d.main)!;
  const related = d.related.map((k) => parseRefKey(k)!).filter(Boolean);
  const [texts, setTexts] = useState<Record<string, string>>({});

  useEffect(() => {
    let alive = true;
    setTexts({});
    [d.main, ...d.related].forEach((k) => {
      const r = parseRefKey(k);
      if (r) passageText(r, 4).then((t) => alive && setTexts((p) => ({ ...p, [k]: t })), () => {});
    });
    document.title = `${d.question} · Elos da Palavra`;
    return () => { alive = false; };
  }, [d]);

  const explored = () => { update((s, now) => recordDiscovery(s, d.id, now)); track('descoberta_explorada'); };

  return (
    <div className="page discovery">
      {id && !found && <p className="note">Não encontramos essa descoberta. Esta é a de hoje.</p>}
      <p className="kicker">{d.id === today.id ? 'Descoberta do dia' : 'Descoberta'}</p>
      <h1>{d.question}</h1>
      <p className="lead">{d.explanation}</p>
      {!d.validated && <p className="note">Conteúdo editorial em revisão.</p>}

      <section className="card">
        <h2>{formatRef(main)} <span className="tr">Bíblia Livre</span></h2>
        <p className="center-text" lang="pt-BR">{texts[d.main] ?? 'Carregando…'}</p>
        <div className="row">
          <a className="btn primary" href={toHash({ name: 'mapa', book: main.book, chapter: main.chapter, verse: main.verse })} onClick={explored}>Explorar conexões</a>
          <a className="btn" href={lerHash(main)} onClick={explored}>Ler no contexto</a>
        </div>
      </section>

      <h2 className="section-title">Passagens relacionadas</h2>
      <ul className="related">
        {related.map((r, i) => (
          <li key={d.related[i]}>
            <a href={lerHash(r)} onClick={explored}>
              <b>{formatRef(r)}</b>
              <span>{texts[d.related[i]] ?? ''}</span>
            </a>
          </li>
        ))}
      </ul>

      <h2 className="section-title">Outras descobertas</h2>
      <ul className="other-disc">
        {DISCOVERIES.filter((x) => x.id !== d.id).map((x) => (
          <li key={x.id}><a href={toHash({ name: 'descoberta', id: x.id })}>{x.question}</a></li>
        ))}
      </ul>
    </div>
  );
}
