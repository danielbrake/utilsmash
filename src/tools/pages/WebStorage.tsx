import { useEffect, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, RefreshCw } from "lucide-react";

type StoreKind = "localStorage" | "sessionStorage";

function snapshot(kind: StoreKind): { key: string; value: string }[] {
  const store = kind === "localStorage" ? localStorage : sessionStorage;
  const out: { key: string; value: string }[] = [];
  for (let i = 0; i < store.length; i++) {
    const k = store.key(i);
    if (k === null) continue;
    out.push({ key: k, value: store.getItem(k) ?? "" });
  }
  return out.sort((a, b) => a.key.localeCompare(b.key));
}

function sizeOf(s: string): number { return new Blob([s]).size; }

export default function WebStorage() {
  const [kind, setKind] = useState<StoreKind>("localStorage");
  const [items, setItems] = useState<{ key: string; value: string }[]>([]);
  const [filter, setFilter] = useState("");

  const refresh = () => setItems(snapshot(kind));
  useEffect(refresh, [kind]);

  const remove = (k: string) => {
    (kind === "localStorage" ? localStorage : sessionStorage).removeItem(k);
    refresh();
  };

  const clearAll = () => {
    if (!confirm(`Clear all of ${kind} for this origin?`)) return;
    (kind === "localStorage" ? localStorage : sessionStorage).clear();
    refresh();
  };

  const filtered = items.filter((i) => !filter || i.key.toLowerCase().includes(filter.toLowerCase()) || i.value.toLowerCase().includes(filter.toLowerCase()));
  const totalBytes = items.reduce((s, i) => s + sizeOf(i.key) + sizeOf(i.value), 0);

  return (
    <ToolShell
      title="Web Storage Viewer"
      description="Inspect localStorage / sessionStorage for this origin."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={refresh}><RefreshCw /> Refresh</Button>
          <Button size="sm" variant="destructive" onClick={clearAll}><Trash2 /> Clear all</Button>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div>
          <Label>Store</Label>
          <select value={kind} onChange={(e) => setKind(e.target.value as StoreKind)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
            <option>localStorage</option><option>sessionStorage</option>
          </select>
        </div>
        <div className="flex-1 min-w-[200px]"><Label>Filter</Label><Input value={filter} onChange={(e) => setFilter(e.target.value)} className="mt-1" /></div>
        <span className="mb-2 text-xs text-muted-foreground">{items.length} keys · {(totalBytes / 1024).toFixed(2)} KB total</span>
      </div>
      <div className="overflow-auto rounded-md border bg-card">
        {filtered.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">Nothing here.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr><th className="px-3 py-2 text-left">Key</th><th className="px-3 py-2 text-left">Value</th><th className="px-3 py-2 text-right">Size</th><th className="px-3 py-2"></th></tr>
            </thead>
            <tbody className="font-mono-editor text-xs">
              {filtered.map(({ key, value }) => (
                <tr key={key} className="border-t align-top">
                  <td className="break-all px-3 py-1.5">{key}</td>
                  <td className="break-all px-3 py-1.5">
                    <details>
                      <summary className="cursor-pointer text-muted-foreground">{value.slice(0, 80)}{value.length > 80 ? "…" : ""}</summary>
                      <pre className="mt-1 max-h-40 overflow-auto whitespace-pre-wrap">{value}</pre>
                    </details>
                  </td>
                  <td className="px-3 py-1.5 text-right">{sizeOf(value)}B</td>
                  <td className="px-3 py-1.5 text-right"><Button size="icon" variant="ghost" onClick={() => remove(key)}><Trash2 /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </ToolShell>
  );
}
