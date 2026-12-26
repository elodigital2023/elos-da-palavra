import { useEffect, useState } from 'react';
import { toHash, type Route } from '../lib/router';
import { useApp } from '../state';

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="logo">
      <path d="M5 23 Q16 2 27 23" fill="none" stroke="var(--arc)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M9 23 Q16 11 23 23" fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="5" cy="23" r="3" fill="var(--accent)" />
      <circle cx="27" cy="23" r="3" fill="var(--accent)" />
    </svg>
  );
}

function readTheme(): 'light' | 'dark' {
  try { return localStorage.getItem('elos-tema') === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
}

export function Header({ route }: { route: Route }) {
  const { progress } = useApp();
  const [theme, setTheme] = useState(readTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('elos-tema', theme); } catch { /* ignora */ }
  }, [theme]);

  const last = progress.lastReading;
  const readHref = last ? toHash({ name: 'ler', book: last.book, chapter: last.chapter }) : '#ler-GEN-1';
  const items = [
    { href: '#inicio', label: 'Início', active: route.name === 'inicio', icon: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z' },
    { href: '#livros', label: 'Livros', active: route.name === 'livros' || route.name === 'livro', icon: 'M5 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H5zM19 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z' },
    { href: readHref, label: 'Ler', active: route.name === 'ler', icon: 'M4 6h16M4 10h16M4 14h10M4 18h12' },
    { href: '#progresso', label: 'Progresso', active: route.name === 'progresso' || route.name === 'favoritos', icon: 'M5 20V12M10 20V8M15 20v-5M20 20V4' },
  ];

  return (
    <header className="top">
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <a href="#inicio" className="brand" aria-label="Elos da Palavra, início">
        <Logo />
        <span>Elos da Palavra</span>
      </a>
      <nav className="nav" aria-label="Principal">
        {items.map((i) => (
          <a key={i.label} href={i.href} aria-current={i.active ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={i.icon} /></svg>
            <span>{i.label}</span>
          </a>
        ))}
      </nav>
      <button
        type="button"
        className="theme"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
        title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
      >
        {theme === 'dark'
          ? <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></svg>
          : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>}
      </button>
    </header>
  );
}
