// Camada de persistência. Hoje: IndexedDB no aparelho (com reserva em localStorage e memória).
// No Premium, basta outra implementação de KeyValueStore (ex.: banco remoto com login).
export interface KeyValueStore {
  readonly kind: 'indexeddb' | 'localstorage' | 'memory';
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T): Promise<void>;
}

const DB = 'elos-da-palavra';
const STORE = 'kv';

class IdbStore implements KeyValueStore {
  readonly kind = 'indexeddb' as const;
  private db: Promise<IDBDatabase>;
  constructor(idb: IDBFactory) {
    this.db = new Promise((resolve, reject) => {
      const req = idb.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  private async tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
    const db = await this.db;
    return new Promise<T>((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const req = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(req.result as T);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  }
  get<T>(key: string) { return this.tx<T | undefined>('readonly', (s) => s.get(key)); }
  async set<T>(key: string, value: T) { await this.tx('readwrite', (s) => s.put(value, key)); }
}

class LocalStore implements KeyValueStore {
  readonly kind = 'localstorage' as const;
  async get<T>(key: string) {
    const v = localStorage.getItem(`${DB}:${key}`);
    return v ? (JSON.parse(v) as T) : undefined;
  }
  async set<T>(key: string, value: T) { localStorage.setItem(`${DB}:${key}`, JSON.stringify(value)); }
}

export class MemoryStore implements KeyValueStore {
  readonly kind = 'memory' as const;
  private m = new Map<string, unknown>();
  async get<T>(key: string) { return this.m.get(key) as T | undefined; }
  async set<T>(key: string, value: T) { this.m.set(key, structuredClone(value)); }
}

/** Escolhe a melhor opção que funcionar neste navegador. */
export async function openStore(): Promise<KeyValueStore> {
  try {
    if (typeof indexedDB !== 'undefined') {
      const s = new IdbStore(indexedDB);
      await s.get('__probe');
      return s;
    }
  } catch { /* segue para a próxima opção */ }
  try {
    localStorage.setItem(`${DB}:__probe`, '1');
    return new LocalStore();
  } catch { /* segue */ }
  return new MemoryStore();
}
