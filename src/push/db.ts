// A few values the page and the service worker (web-app/sw.js) both read. The records themselves are not here.
// Keys: "token" (this phone's own random key at the server), "rings", "lock", "open" (the notification last tapped).
const NAME = "jidemie-push", STORE = "kv";

function open(): Promise<IDBDatabase> {
  return new Promise((done, fail) => {
    const r = indexedDB.open(NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => done(r.result);
    r.onerror = () => fail(r.error);
  });
}

async function run<T>(mode: IDBTransactionMode, act: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((done, fail) => {
      const t = db.transaction(STORE, mode), r = act(t.objectStore(STORE));
      t.oncomplete = () => done(r.result as T);
      t.onerror = t.onabort = () => fail(t.error);
    });
  } finally { db.close(); }
}

export const read = <T>(key: string) => run<T | undefined>("readonly", (s) => s.get(key));
export const write = (key: string, value: unknown) => run<void>("readwrite", (s) => s.put(value, key));
export const drop = (key: string) => run<void>("readwrite", (s) => s.delete(key));
