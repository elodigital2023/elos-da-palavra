import 'fake-indexeddb/auto';
import { openStore } from './storage';

describe('armazenamento', () => {
  it('usa IndexedDB e guarda entre aberturas', async () => {
    const a = await openStore();
    expect(a.kind).toBe('indexeddb');
    await a.set('progress', { sessions: 3 });
    const b = await openStore();
    expect(await b.get('progress')).toEqual({ sessions: 3 });
  });
});
