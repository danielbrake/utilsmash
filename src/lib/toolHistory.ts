// IndexedDB-backed per-tool history. Each entry is a small text blob keyed by
// (slug, field). Used for "recent inputs" dropdowns.

const DB = "utilsmash-history";
const STORE = "entries";
const MAX_PER_KEY = 25;

interface Entry {
  id: string;
  key: string;
  value: string;
  ts: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      const store = db.createObjectStore(STORE, { keyPath: "id" });
      store.createIndex("key", "key", { unique: false });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export async function pushHistory(slug: string, field: string, value: string) {
  if (!value || value.length > 50_000) return;
  const db = await open();
  const key = `${slug}:${field}`;
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    store.add({ id: crypto.randomUUID(), key, value, ts: Date.now() } satisfies Entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  // Trim
  const all = await listHistory(slug, field);
  if (all.length > MAX_PER_KEY) {
    const excess = all.slice(MAX_PER_KEY);
    const db2 = await open();
    await new Promise<void>((resolve) => {
      const tx = db2.transaction(STORE, "readwrite");
      for (const e of excess) tx.objectStore(STORE).delete(e.id);
      tx.oncomplete = () => resolve();
    });
  }
}

export async function listHistory(slug: string, field: string): Promise<Entry[]> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const idx = tx.objectStore(STORE).index("key");
    const req = idx.getAll(`${slug}:${field}`);
    req.onsuccess = () => resolve((req.result as Entry[]).sort((a, b) => b.ts - a.ts));
    req.onerror = () => reject(req.error);
  });
}

export async function clearHistory(slug: string, field?: string) {
  const db = await open();
  const all = await new Promise<Entry[]>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result as Entry[]);
    req.onerror = () => reject(req.error);
  });
  const targets = all.filter((e) =>
    field ? e.key === `${slug}:${field}` : e.key.startsWith(`${slug}:`)
  );
  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE, "readwrite");
    for (const e of targets) tx.objectStore(STORE).delete(e.id);
    tx.oncomplete = () => resolve();
  });
}
