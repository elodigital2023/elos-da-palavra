import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { openStore, type KeyValueStore } from './lib/storage';
import { countEvent, emptyProgress, normalize, type ProgressState } from './lib/progress';

const KEY = 'progress';
const BACKUP = 'elos-da-palavra:progress-backup';

function readBackup(): ProgressState | null {
  try { const v = localStorage.getItem(BACKUP); return v ? normalize(JSON.parse(v)) : null; } catch { return null; }
}

interface Ctx {
  progress: ProgressState;
  ready: boolean;
  storeKind: KeyValueStore['kind'] | null;
  update: (fn: (s: ProgressState, now: number) => ProgressState) => void;
  track: (event: string) => void;
  trail: string[]; // caminho de exploração no mapa (refKeys), o primeiro é a origem
  setTrail: (t: string[]) => void;
  mapJump: string | null; // "LIVRO-CAP" do capítulo aberto por "Ler passagem" no mapa
  setMapJump: (k: string | null) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(emptyProgress);
  const [ready, setReady] = useState(false);
  const [trail, setTrailState] = useState<string[]>(() => { try { return JSON.parse(sessionStorage.getItem('elos-trilha') || '[]'); } catch { return []; } });
  const setTrail = useCallback((t: string[]) => { setTrailState(t); try { sessionStorage.setItem('elos-trilha', JSON.stringify(t)); } catch { /* ignora */ } }, []);
  const [mapJump, setMapJumpState] = useState<string | null>(() => { try { return sessionStorage.getItem('elos-salto'); } catch { return null; } });
  const setMapJump = useCallback((k: string | null) => { setMapJumpState(k); try { if (k) sessionStorage.setItem('elos-salto', k); else sessionStorage.removeItem('elos-salto'); } catch { /* ignora */ } }, []);
  const [toast, setToast] = useState<string | null>(null);
  const store = useRef<KeyValueStore | null>(null);
  const latest = useRef(progress);
  const queue = useRef<((s: ProgressState, now: number) => ProgressState)[]>([]);

  // grava no armazenamento principal e, de forma imediata, numa cópia de segurança no localStorage,
  // para não perder o último passo se a página fechar antes de o IndexedDB terminar.
  const persist = (s: ProgressState) => {
    const stamped = { ...s, savedAt: Date.now() };
    try { localStorage.setItem(BACKUP, JSON.stringify(stamped)); } catch { /* sem cópia */ }
    store.current?.set(KEY, stamped).catch(() => { /* sem persistência: segue em memória */ });
  };

  useEffect(() => {
    let alive = true;
    openStore().then(async (s) => {
      store.current = s;
      let loaded = emptyProgress();
      try { loaded = normalize(await s.get(KEY)); } catch { /* dado ilegível: começa do zero */ }
      const backup = readBackup();
      if (backup && (backup.savedAt ?? 0) > (loaded.savedAt ?? 0)) loaded = backup;
      // aplica o que aconteceu antes de o armazenamento abrir
      for (const fn of queue.current) loaded = fn(loaded, Date.now());
      queue.current = [];
      if (!alive) return;
      latest.current = loaded;
      setProgress(loaded);
      persist(loaded);
      setReady(true);
    });
    return () => { alive = false; };
  }, []);

  const update = useCallback((fn: (s: ProgressState, now: number) => ProgressState) => {
    if (!store.current) { queue.current.push(fn); return; }
    const next = fn(latest.current, Date.now());
    latest.current = next;
    setProgress(next);
    persist(next);
  }, []);

  const track = useCallback((event: string) => update((s) => countEvent(s, event)), [update]);

  const timer = useRef<number>();
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  return (
    <AppCtx.Provider value={{ progress, ready, storeKind: store.current?.kind ?? null, update, track, trail, setTrail, mapJump, setMapJump, toast, showToast }}>
      {children}
    </AppCtx.Provider>
  );
}

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp fora do AppProvider');
  return c;
}

/** Carrega algo assíncrono com estados de carregando e erro. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]): { data?: T; error?: string; loading: boolean } {
  const [st, setSt] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  useEffect(() => {
    let alive = true;
    setSt((s) => ({ data: s.data, loading: true }));
    fn().then((data) => alive && setSt({ data, loading: false }), (e: Error) => alive && setSt({ error: e.message || 'Erro ao carregar', loading: false }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return st;
}
