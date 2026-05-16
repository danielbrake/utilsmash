import { useEffect, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

interface Info {
  name: string;
  version: number;
  stores: { name: string; count: number; sample: unknown[] }[];
}

async function listDatabases(): Promise<{ name: string; version: number }[]> {
  type N = typeof indexedDB & { databases?: () => Promise<{ name?: string; version?: number }[]> };
  const f = (indexedDB as N).databases;
  if (!f) return [];
  const arr = await f.call(indexedDB);
  return arr
    .filter((d) => typeof d.name === "string")
    .map((d) => ({ name: d.name as string, version: d.version ?? 1 }));
}

function open(name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(name);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

function countAndSample(db: IDBDatabase, store: string): Promise<{ count: number; sample: unknown[] }> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readonly");
    const s = tx.objectStore(store);
    const sample: unknown[] = [];
    const req = s.openCursor();
    req.onsuccess = (e) => {
      const cursor = (e.target as IDBRequest<IDBCursorWithValue>).result;
      if (cursor && sample.length < 5) {
        sample.push(cursor.value);
        cursor.continue();
      } else {
        const cnt = s.count();
        cnt.onsuccess = () => resolve({ count: cnt.result, sample });
        cnt.onerror = () => reject(cnt.error);
      }
    };
    req.onerror = () => reject(req.error);
  });
}

export default function IndexedDbViewer() {
  const [list, setList] = useState<{ name: string; version: number }[]>([]);
  const [info, setInfo] = useState<Info | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const refresh = async () => {
    setErr(null);
    try { setList(await listDatabases()); }
    catch (e) { setErr(e instanceof Error ? e.message : "Could not list databases"); }
  };

  useEffect(() => { refresh(); }, []);

  const inspect = async (name: string) => {
    setErr(null);
    setInfo(null);
    try {
      const db = await open(name);
      const stores: Info["stores"] = [];
      for (const s of Array.from(db.objectStoreNames)) {
        stores.push({ name: s, ...(await countAndSample(db, s)) });
      }
      setInfo({ name, version: db.version, stores });
      db.close();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Open failed");
    }
  };

  return (
    <ToolShell
      title="IndexedDB Viewer"
      description="Browse IndexedDB databases owned by this origin."
      actions={
        <Button variant="outline" size="sm" onClick={refresh}><RefreshCw /> Refresh</Button>
      }
    >
      {err && <div className="mb-3 text-sm text-destructive">{err}</div>}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <div>
          <Label>Databases ({list.length})</Label>
          <div className="mt-1 rounded-md border bg-card">
            {list.length === 0 ? (
              <div className="p-3 text-sm text-muted-foreground">
                None on this origin yet. (Try opening the Code Snippet Organizer first.)
              </div>
            ) : (
              list.map((d) => (
                <button
                  key={d.name}
                  onClick={() => inspect(d.name)}
                  className={`block w-full border-b px-3 py-2 text-left text-sm last:border-b-0 hover:bg-accent ${info?.name === d.name ? "bg-accent" : ""}`}
                >
                  <div className="font-medium">{d.name}</div>
                  <div className="text-[11px] text-muted-foreground">v{d.version}</div>
                </button>
              ))
            )}
          </div>
        </div>

        <div>
          {info ? (
            <div className="space-y-3">
              <div className="text-sm">
                <span className="font-semibold">{info.name}</span> · version {info.version} · {info.stores.length} stores
              </div>
              {info.stores.map((s) => (
                <div key={s.name} className="rounded-md border bg-card">
                  <div className="flex items-center justify-between border-b px-3 py-2">
                    <span className="font-mono-editor text-sm">{s.name}</span>
                    <span className="text-xs text-muted-foreground">{s.count} records</span>
                  </div>
                  <pre className="max-h-64 overflow-auto p-3 font-mono-editor text-xs">
                    {s.sample.length === 0 ? "(empty)" : JSON.stringify(s.sample, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid h-40 place-items-center text-sm text-muted-foreground">
              Pick a database on the left.
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
