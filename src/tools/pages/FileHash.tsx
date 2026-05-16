import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FileDropZone } from "@/components/FileDropZone";
import { copyToClipboard } from "@/lib/utils";
import { Copy } from "lucide-react";

interface Hashes {
  name: string;
  size: number;
  sha1: string;
  sha256: string;
  sha512: string;
  ms: number;
}

async function digest(algo: string, buf: ArrayBuffer): Promise<string> {
  const h = await crypto.subtle.digest(algo, buf);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default function FileHash() {
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<Hashes[]>([]);

  const onFiles = async (files: File[]) => {
    setBusy(true);
    const out: Hashes[] = [];
    for (const f of files) {
      const t = performance.now();
      const buf = await f.arrayBuffer();
      const [sha1, sha256, sha512] = await Promise.all([digest("SHA-1", buf), digest("SHA-256", buf), digest("SHA-512", buf)]);
      out.push({ name: f.name, size: f.size, sha1, sha256, sha512, ms: Math.round(performance.now() - t) });
    }
    setItems((prev) => [...out, ...prev]);
    setBusy(false);
  };

  return (
    <ToolShell title="File Hash" description="SHA-1, SHA-256, SHA-512 of any local file. Drag in multiple at once.">
      <FileDropZone multiple onFiles={onFiles}>
        <div>
          <strong className="text-foreground">Drop files</strong> here or click to pick — they never leave your browser.
        </div>
      </FileDropZone>
      {busy && <div className="mt-3 text-sm text-muted-foreground">Hashing…</div>}
      {items.length > 0 && (
        <div className="mt-4 space-y-3">
          {items.map((it, i) => (
            <div key={i} className="rounded-md border bg-card p-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{it.name}</span>
                <span className="text-xs text-muted-foreground">{(it.size / 1024).toFixed(1)} KB · {it.ms} ms</span>
              </div>
              {[["SHA-1", it.sha1], ["SHA-256", it.sha256], ["SHA-512", it.sha512]].map(([k, v]) => (
                <div key={k} className="mt-2">
                  <div className="flex items-center justify-between">
                    <Label>{k}</Label>
                    <Button size="icon" variant="ghost" onClick={() => copyToClipboard(v)}><Copy /></Button>
                  </div>
                  <pre className="mt-1 break-all rounded border bg-background p-2 font-mono-editor text-[11px]">{v}</pre>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </ToolShell>
  );
}
