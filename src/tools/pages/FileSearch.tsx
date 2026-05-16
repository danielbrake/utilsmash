import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface Entry {
  name: string;
  path: string;
  size: number;
  type: string;
  preview: string;
}

const TEXTY = /\.(txt|md|json|js|ts|tsx|jsx|css|html|csv|log|xml|yml|yaml)$/i;

export default function FileSearch() {
  const [files, setFiles] = useState<Entry[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);

  const onFiles = async (list: FileList | null) => {
    if (!list) return;
    setBusy(true);
    const results: Entry[] = [];
    for (const f of Array.from(list)) {
      let preview = "";
      if (TEXTY.test(f.name) && f.size < 250_000) {
        try {
          preview = (await f.text()).slice(0, 4000);
        } catch { /* empty */ }
      }
      const path = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name;
      results.push({ name: f.name, path, size: f.size, type: f.type || "", preview });
    }
    setFiles(results);
    setBusy(false);
  };

  const matches = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return files;
    return files.filter(
      (f) => f.name.toLowerCase().includes(needle) || f.path.toLowerCase().includes(needle) || f.preview.toLowerCase().includes(needle)
    );
  }, [files, q]);

  return (
    <ToolShell
      title="Local File Search"
      description="Pick a folder; the index lives in memory."
      about={
        <>
          The folder picker uses <code>webkitdirectory</code> — Chrome, Edge, and Safari support it; Firefox is partial.
          Files are read into memory client-side; nothing leaves your browser. Only text-like files under 250 KB get
          full-content indexed for the search.
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <Label>Index a folder</Label>
            <div className="mt-1">
              <input
                type="file"
                /* @ts-expect-error non-standard but widely supported */
                webkitdirectory=""
                directory=""
                multiple
                onChange={(e) => onFiles(e.currentTarget.files)}
                className="text-sm file:mr-2 file:rounded-md file:border file:bg-secondary file:px-3 file:py-1 file:text-sm"
              />
            </div>
          </div>
          <div className="flex-1 min-w-[220px]">
            <Label>Search ({files.length} indexed)</Label>
            <Input value={q} onChange={(e) => setQ(e.target.value)} className="mt-1" placeholder="Name, path, or content…" />
          </div>
          {files.length > 0 && (
            <Button variant="outline" onClick={() => { setFiles([]); setQ(""); }}>Clear</Button>
          )}
        </div>

        {busy && <div className="text-sm text-muted-foreground">Indexing…</div>}

        <div className="rounded-md border bg-card">
          {matches.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {files.length === 0 ? "Pick a folder above to start." : "No matches."}
            </div>
          ) : (
            <ul>
              {matches.slice(0, 200).map((f) => (
                <li key={f.path} className="border-b p-3 last:border-b-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate font-medium">{f.name}</div>
                      <div className="truncate text-xs text-muted-foreground">{f.path}</div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {(f.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                  {q && f.preview && f.preview.toLowerCase().includes(q.toLowerCase()) && (
                    <pre className="mt-2 max-h-32 overflow-auto rounded bg-muted p-2 font-mono-editor text-[11px]">
                      {f.preview.slice(Math.max(0, f.preview.toLowerCase().indexOf(q.toLowerCase()) - 80), f.preview.toLowerCase().indexOf(q.toLowerCase()) + 200)}
                    </pre>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
