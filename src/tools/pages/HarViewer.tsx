import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FileDropZone } from "@/components/FileDropZone";

interface Entry {
  url: string;
  method: string;
  status: number;
  size: number;
  time: number;
  mime: string;
  requestHeaders: { name: string; value: string }[];
  responseHeaders: { name: string; value: string }[];
  responseText: string;
}

interface HarEntry {
  request?: {
    method?: string;
    url?: string;
    headers?: { name?: string; value?: string }[];
  };
  response?: {
    status?: number;
    headers?: { name?: string; value?: string }[];
    content?: { mimeType?: string; text?: string; size?: number };
  };
  time?: number;
}

function color(code: number) {
  if (code < 200) return "text-sky-300";
  if (code < 300) return "text-emerald-300";
  if (code < 400) return "text-amber-300";
  return "text-red-400";
}

export default function HarViewer() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const onFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setErr(null);
    try {
      const text = await file.text();
      const har = JSON.parse(text) as { log?: { entries?: HarEntry[] } };
      const list = (har.log?.entries ?? []).map<Entry>((e) => ({
        url: e.request?.url ?? "",
        method: e.request?.method ?? "GET",
        status: e.response?.status ?? 0,
        size: e.response?.content?.size ?? 0,
        time: e.time ?? 0,
        mime: e.response?.content?.mimeType ?? "",
        requestHeaders: (e.request?.headers ?? []).map((h) => ({ name: h.name ?? "", value: h.value ?? "" })),
        responseHeaders: (e.response?.headers ?? []).map((h) => ({ name: h.name ?? "", value: h.value ?? "" })),
        responseText: e.response?.content?.text ?? "",
      }));
      setEntries(list);
      setSelected(list.length > 0 ? 0 : null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Invalid HAR");
    }
  };

  const visible = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    return entries
      .map((e, i) => ({ e, i }))
      .filter(({ e }) => !needle || e.url.toLowerCase().includes(needle) || String(e.status).includes(needle));
  }, [entries, filter]);

  const sel = selected !== null ? entries[selected] : null;

  return (
    <ToolShell
      title="HAR File Viewer"
      description="Drag in a HAR export (DevTools → Network → Save all as HAR)."
      about={
        <>
          HAR files often include request/response bodies — strip sensitive headers (<code>Authorization</code>,
          <code> Cookie</code>) before sharing them. Chrome and Firefox both honor the <em>"Preserve log"</em> setting,
          which captures across navigations. Large captures can be hundreds of MB.
        </>
      }
    >
      <FileDropZone accept=".har,application/json" onFiles={onFiles} className="mb-3">
        <div><strong className="text-foreground">Drop a .har</strong> here or click to pick.</div>
      </FileDropZone>
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <Label>Filter</Label>
          <Input value={filter} onChange={(e) => setFilter(e.target.value)} className="mt-1" placeholder="URL or status…" />
        </div>
      </div>
      {err && <div className="text-sm text-destructive">{err}</div>}

      {entries.length > 0 && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
          <div className="max-h-[60vh] overflow-auto rounded-md border bg-card">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left">Method</th>
                  <th className="px-3 py-2 text-left">Status</th>
                  <th className="px-3 py-2 text-left">URL</th>
                  <th className="px-3 py-2 text-right">Size</th>
                  <th className="px-3 py-2 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="font-mono-editor text-xs">
                {visible.map(({ e, i }) => (
                  <tr
                    key={i}
                    onClick={() => setSelected(i)}
                    className={`cursor-pointer border-t hover:bg-accent/50 ${selected === i ? "bg-accent" : ""}`}
                  >
                    <td className="px-3 py-1">{e.method}</td>
                    <td className={`px-3 py-1 ${color(e.status)}`}>{e.status}</td>
                    <td className="px-3 py-1 max-w-[420px] truncate">{e.url}</td>
                    <td className="px-3 py-1 text-right">{e.size}</td>
                    <td className="px-3 py-1 text-right">{e.time.toFixed(0)} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {sel && (
            <div className="space-y-3">
              <div>
                <Label>URL</Label>
                <div className="mt-1 break-all rounded border bg-card p-2 font-mono-editor text-xs">{sel.url}</div>
              </div>
              <div>
                <Label>Response headers</Label>
                <pre className="mt-1 max-h-40 overflow-auto rounded border bg-card p-2 font-mono-editor text-xs">
                  {sel.responseHeaders.map((h) => `${h.name}: ${h.value}`).join("\n")}
                </pre>
              </div>
              <div>
                <Label>Body ({sel.mime || "n/a"})</Label>
                <pre className="mt-1 max-h-60 overflow-auto rounded border bg-card p-2 font-mono-editor text-xs">
                  {sel.responseText.slice(0, 4000) || "(empty)"}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </ToolShell>
  );
}
