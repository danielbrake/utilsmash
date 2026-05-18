// Minimal API for stuffing arbitrary text into the Snippets IndexedDB store
// from any tool, without coupling each tool to the Snippets internals.

const DB = "utilsmash-snippets";
const STORE = "snippets";

interface Snippet {
  id: string;
  title: string;
  language: string;
  tags: string;
  code: string;
  updatedAt: number;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

export async function saveSnippet(title: string, code: string, language = "txt", tags = "") {
  const db = await open();
  const snip: Snippet = {
    id: crypto.randomUUID(),
    title,
    language,
    tags,
    code,
    updatedAt: Date.now(),
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite").objectStore(STORE).put(snip);
    tx.onsuccess = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return snip.id;
}
