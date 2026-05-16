import { useMemo, useState } from "react";
import { FixedSizeList } from "react-window";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FileDropZone } from "@/components/FileDropZone";

export default function JsonLarge() {
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setStatus(`Loading ${f.name} (${(f.size / 1024 / 1024).toFixed(1)} MB)…`);
    setText(await f.text());
    setStatus(null);
  };

  const data = useMemo(() => {
    if (!text.trim()) return null;
    try {
      const v = JSON.parse(text);
      if (!Array.isArray(v)) return { error: "Top-level JSON must be an array." };
      return { items: v as unknown[] };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Invalid JSON" };
    }
  }, [text]);

  const visible = useMemo(() => {
    if (!data || "error" in data) return [] as { idx: number; raw: string }[];
    const needle = filter.trim().toLowerCase();
    return data.items
      .map((v, i) => ({ idx: i, raw: typeof v === "string" ? v : JSON.stringify(v) }))
      .filter((row) => !needle || row.raw.toLowerCase().includes(needle));
  }, [data, filter]);

  return (
    <ToolShell title="JSON Large-File Explorer" description="Virtualized viewer for very large JSON arrays — handles tens of thousands of rows.">
      <div className="space-y-3">
        <FileDropZone accept="application/json,.json" onFiles={onFiles}>
          <div><strong className="text-foreground">Drop a JSON file</strong> here or click to pick.</div>
        </FileDropZone>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[220px]">
            <Label>Filter</Label>
            <Input value={filter} onChange={(e) => setFilter(e.target.value)} className="mt-1" placeholder="Substring (case-insensitive)" />
          </div>
          {text && (
            <Button variant="outline" onClick={() => { setText(""); setFilter(""); }}>Clear</Button>
          )}
        </div>

        {status && <div className="text-sm text-muted-foreground">{status}</div>}
        {data && "error" in data && <div className="text-sm text-destructive">{data.error}</div>}
        {data && "items" in data && data.items && (
          <div className="text-xs text-muted-foreground">
            {data.items.length.toLocaleString()} items total · {visible.length.toLocaleString()} visible
          </div>
        )}

        {visible.length > 0 && (
          <div className="rounded-md border bg-card">
            <FixedSizeList
              height={Math.min(560, visible.length * 28 + 4)}
              itemCount={visible.length}
              itemSize={28}
              width="100%"
            >
              {({ index, style }) => {
                const row = visible[index];
                return (
                  <div style={style} className="flex items-center gap-3 border-b px-3 font-mono-editor text-xs">
                    <span className="w-16 shrink-0 text-right text-muted-foreground">#{row.idx}</span>
                    <span className="truncate">{row.raw}</span>
                  </div>
                );
              }}
            </FixedSizeList>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
