import type { Collection, Environment } from "./apiTypes";

const DB = "utilsmash-api";
const VERSION = 1;
const COLLECTIONS = "collections";
const ENVIRONMENTS = "environments";
const SETTINGS = "settings";

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(COLLECTIONS)) db.createObjectStore(COLLECTIONS, { keyPath: "id" });
      if (!db.objectStoreNames.contains(ENVIRONMENTS)) db.createObjectStore(ENVIRONMENTS, { keyPath: "id" });
      if (!db.objectStoreNames.contains(SETTINGS)) db.createObjectStore(SETTINGS, { keyPath: "key" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function readAll<T>(db: IDBDatabase, store: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readonly").objectStore(store).getAll();
    tx.onsuccess = () => resolve(tx.result as T[]);
    tx.onerror = () => reject(tx.error);
  });
}

function putOne<T>(db: IDBDatabase, store: string, value: T): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite").objectStore(store).put(value);
    tx.onsuccess = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function deleteOne(db: IDBDatabase, store: string, id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite").objectStore(store).delete(id);
    tx.onsuccess = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export const apiStore = {
  async listCollections(): Promise<Collection[]> {
    const db = await open();
    const all = await readAll<Collection>(db, COLLECTIONS);
    return all.sort((a, b) => a.name.localeCompare(b.name));
  },
  async saveCollection(c: Collection): Promise<void> {
    c.updatedAt = Date.now();
    await putOne(await open(), COLLECTIONS, c);
  },
  async deleteCollection(id: string): Promise<void> {
    await deleteOne(await open(), COLLECTIONS, id);
  },
  async listEnvironments(): Promise<Environment[]> {
    const db = await open();
    const all = await readAll<Environment>(db, ENVIRONMENTS);
    return all.sort((a, b) => a.name.localeCompare(b.name));
  },
  async saveEnvironment(e: Environment): Promise<void> {
    e.updatedAt = Date.now();
    await putOne(await open(), ENVIRONMENTS, e);
  },
  async deleteEnvironment(id: string): Promise<void> {
    await deleteOne(await open(), ENVIRONMENTS, id);
  },
  async getActiveEnvId(): Promise<string | null> {
    const db = await open();
    return new Promise((resolve) => {
      const tx = db.transaction(SETTINGS, "readonly").objectStore(SETTINGS).get("activeEnvId");
      tx.onsuccess = () => resolve((tx.result as { value: string } | undefined)?.value ?? null);
      tx.onerror = () => resolve(null);
    });
  },
  async setActiveEnvId(id: string | null): Promise<void> {
    await putOne(await open(), SETTINGS, { key: "activeEnvId", value: id });
  },
};
