import { useEffect, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { Copy, Plus, Trash2 } from "lucide-react";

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

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
function all<T>(db: IDBDatabase): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
    tx.onsuccess = () => resolve(tx.result as T[]);
    tx.onerror = () => reject(tx.error);
  });
}
function put<T>(db: IDBDatabase, v: T): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite").objectStore(STORE).put(v);
    tx.onsuccess = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
function del(db: IDBDatabase, id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite").objectStore(STORE).delete(id);
    tx.onsuccess = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export default function Snippets() {
  const [db, setDb] = useState<IDBDatabase | null>(null);
  const [items, setItems] = useState<Snippet[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    openDb().then(async (d) => {
      setDb(d);
      setItems(await all<Snippet>(d));
    });
  }, []);

  const current = items.find((i) => i.id === selected);

  const add = async () => {
    if (!db) return;
    const s: Snippet = {
      id: crypto.randomUUID(),
      title: "Untitled",
      language: "ts",
      tags: "",
      code: "",
      updatedAt: Date.now(),
    };
    await put(db, s);
    setItems([s, ...items]);
    setSelected(s.id);
  };

  const save = async (patch: Partial<Snippet>) => {
    if (!db || !current) return;
    const next = { ...current, ...patch, updatedAt: Date.now() };
    await put(db, next);
    setItems(items.map((i) => (i.id === next.id ? next : i)));
  };

  const remove = async (id: string) => {
    if (!db) return;
    await del(db, id);
    setItems(items.filter((i) => i.id !== id));
    if (selected === id) setSelected(null);
  };

  const filtered = items
    .filter((i) => {
      const n = q.toLowerCase();
      return !n || i.title.toLowerCase().includes(n) || i.tags.toLowerCase().includes(n) || i.code.toLowerCase().includes(n);
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <ToolShell
      title="Code Snippet Organizer"
      description="Snippets are stored locally in IndexedDB."
      about={
        <>
          Persisted in IndexedDB (database <code>utilsmash-snippets</code>). The Settings page export/restore covers
          localStorage but <em>not</em> IndexedDB — back snippets up separately if they matter. Use the IndexedDB
          Viewer tool to inspect the raw store.
        </>
      }
    >
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-[260px_1fr]">
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" />
            <Button onClick={add} size="icon"><Plus /></Button>
          </div>
          <div className="flex-1 overflow-auto rounded-md border bg-card">
            {filtered.length === 0 && (
              <div className="p-3 text-sm text-muted-foreground">No snippets yet.</div>
            )}
            {filtered.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelected(s.id)}
                className={`block w-full border-b px-3 py-2 text-left text-sm hover:bg-accent ${selected === s.id ? "bg-accent" : ""}`}
              >
                <div className="truncate font-medium">{s.title}</div>
                <div className="text-[11px] text-muted-foreground">{s.language} · {new Date(s.updatedAt).toLocaleString()}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          {current ? (
            <div className="flex h-full flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Input value={current.title} onChange={(e) => save({ title: e.target.value })} className="max-w-[40ch]" />
                <Input value={current.language} onChange={(e) => save({ language: e.target.value })} className="w-24" />
                <Input value={current.tags} onChange={(e) => save({ tags: e.target.value })} className="flex-1 min-w-[120px]" placeholder="tags (comma-sep)" />
                <Button variant="outline" size="sm" onClick={() => copyToClipboard(current.code)}>
                  <Copy /> Copy
                </Button>
                <Button variant="destructive" size="sm" onClick={() => remove(current.id)}>
                  <Trash2 /> Delete
                </Button>
              </div>
              <Textarea
                value={current.code}
                onChange={(e) => save({ code: e.target.value })}
                className="flex-1 resize-none"
              />
            </div>
          ) : (
            <div className="grid h-full place-items-center text-sm text-muted-foreground">
              <div>
                <Label>No snippet selected</Label>
                <p className="mt-1">Pick one on the left, or create a new snippet.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
