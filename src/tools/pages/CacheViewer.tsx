import { useEffect, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2, RefreshCw } from "lucide-react";

interface CacheGroup { name: string; entries: { url: string; status: number; type: string }[] }

async function loadCaches(): Promise<CacheGroup[]> {
  if (typeof caches === "undefined") return [];
  const names = await caches.keys();
  const out: CacheGroup[] = [];
  for (const name of names) {
    const cache = await caches.open(name);
    const reqs = await cache.keys();
    const entries = await Promise.all(
      reqs.map(async (r) => {
        const res = await cache.match(r);
        return { url: r.url, status: res?.status ?? 0, type: res?.headers.get("content-type") ?? "" };
      }),
    );
    out.push({ name, entries });
  }
  return out;
}

export default function CacheViewer() {
  const [groups, setGroups] = useState<CacheGroup[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const refresh = async () => {
    setBusy(true);
    setErr(null);
    try { setGroups(await loadCaches()); }
    catch (e) { setErr(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(false); }
  };

  useEffect(() => { refresh(); }, []);

  const removeEntry = async (cacheName: string, url: string) => {
    const cache = await caches.open(cacheName);
    await cache.delete(url);
    refresh();
  };

  const dropCache = async (name: string) => {
    if (!confirm(`Delete cache "${name}"?`)) return;
    await caches.delete(name);
    refresh();
  };

  if (typeof caches === "undefined") {
    return <ToolShell title="Cache Storage Viewer" description="Inspect the Cache Storage used by the service worker."><div className="text-sm text-muted-foreground">CacheStorage isn't available in this context.</div></ToolShell>;
  }

  return (
    <ToolShell
      title="Cache Storage Viewer"
      description="Browse what the service worker has cached."
      actions={<Button size="sm" variant="outline" onClick={refresh} disabled={busy}><RefreshCw /> Refresh</Button>}
    >
      {err && <div className="mb-2 text-sm text-destructive">{err}</div>}
      {groups.length === 0 ? (
        <div className="rounded-md border bg-card p-4 text-sm text-muted-foreground">No caches yet — the SW caches the app shell after first load.</div>
      ) : (
        <div className="space-y-3">
          {groups.map((g) => (
            <div key={g.name} className="rounded-md border bg-card">
              <div className="flex items-center justify-between border-b px-3 py-2">
                <Label>{g.name} ({g.entries.length})</Label>
                <Button size="icon" variant="ghost" onClick={() => dropCache(g.name)}><Trash2 /></Button>
              </div>
              <ul className="max-h-72 divide-y overflow-auto text-xs">
                {g.entries.map((e) => (
                  <li key={e.url} className="flex items-center gap-2 px-3 py-1.5">
                    <span className={`shrink-0 rounded px-2 py-0.5 text-[10px] ${e.status < 300 ? "bg-emerald-500/10 text-emerald-300" : "bg-amber-500/10 text-amber-300"}`}>{e.status}</span>
                    <span className="flex-1 truncate font-mono-editor">{e.url}</span>
                    <span className="hidden text-muted-foreground md:inline">{e.type}</span>
                    <Button size="icon" variant="ghost" onClick={() => removeEntry(g.name, e.url)}><Trash2 /></Button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </ToolShell>
  );
}
