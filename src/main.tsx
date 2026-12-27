import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AppProvider } from './state';
import { ErrorBoundary } from './components/ErrorBoundary';
import { initInstall } from './lib/install';
import { countVisit } from './lib/visits';
import { onPublicSite } from './config';

initInstall();
// Conta a visita só no site publicado (não em localhost nem na homologação).
countVisit(onPublicSite());
import '@fontsource/literata/latin-400.css';
import '@fontsource/literata/latin-600.css';
import '@fontsource/figtree/latin-400.css';
import '@fontsource/figtree/latin-500.css';
import '@fontsource/figtree/latin-700.css';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AppProvider>
        <App />
      </AppProvider>
    </ErrorBoundary>
  </StrictMode>,
);

// PWA: só registra onde o navegador permite (na homologação dentro do Claude não há service worker).
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && window.top === window) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* sem PWA, o app funciona igual */ });
  });
}
