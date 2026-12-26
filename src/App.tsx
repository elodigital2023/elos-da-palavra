import { useEffect, useState } from 'react';
import { parseHash, type Route } from './lib/router';
import { useApp } from './state';
import { Header } from './components/Header';
import { Home } from './components/Home';
import { BookPicker, ChapterPicker } from './components/BookPicker';
import { Reader } from './components/Reader';
import { MapView } from './components/MapView';
import { DiscoveryView } from './components/DiscoveryView';
import { ProgressView } from './components/ProgressView';
import { About } from './components/About';
import { SITE, onPublicSite } from './config';

export function App() {
  const [route, setRoute] = useState<Route>(() => parseHash(location.hash));
  const { toast, track } = useApp();

  useEffect(() => {
    const on = () => { setRoute(parseHash(location.hash)); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  useEffect(() => { track('app_aberto'); }, [track]);


  useEffect(() => {
    const titles: Record<string, string> = { inicio: 'Elos da Palavra', livros: 'Livros · Elos da Palavra', progresso: 'Meu progresso · Elos da Palavra', favoritos: 'Favoritos · Elos da Palavra', sobre: 'Sobre · Elos da Palavra' };
    if (titles[route.name]) document.title = titles[route.name];
  }, [route]);

  let view;
  switch (route.name) {
    case 'livros': view = <BookPicker />; break;
    case 'livro': view = <ChapterPicker book={route.book} />; break;
    case 'ler': view = <Reader key={`${route.book}-${route.chapter}`} route={route} />; break;
    case 'mapa': view = <MapView route={route} />; break;
    case 'descoberta': view = <DiscoveryView id={route.id} />; break;
    case 'progresso': case 'favoritos': view = <ProgressView focus={route.name} />; break;
    case 'sobre': view = <About />; break;
    default: view = <Home />;
  }

  return (
    <>
      <Header route={route} />
      <main id="conteudo">{view}</main>
      <footer className="site-foot"><a href="#sobre">Sobre, créditos e privacidade</a>{onPublicSite() && <> · <a href={`${SITE}/biblia/`}>Livros da Bíblia em texto</a></>}</footer>
      <div className="toast" role="status" aria-live="polite">{toast ?? ''}</div>
    </>
  );
}
