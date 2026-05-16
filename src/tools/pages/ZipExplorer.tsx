import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { FileDropZone } from "@/components/FileDropZone";

interface ZipEntry { name: string; size: number; csize: number; method: number; offset: number; isDir: boolean }

const SIG_CENTRAL = 0x02014b50;

async function readZip(buf: ArrayBuffer): Promise<ZipEntry[]> {
  const view = new DataView(buf);
  const u8 = new Uint8Array(buf);
  const td = new TextDecoder("utf-8");

  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("Not a ZIP file (no EOCD)");
  const centralSize = view.getUint32(eocd + 12, true);
  const centralOff = view.getUint32(eocd + 16, true);
  const entries: ZipEntry[] = [];
  let p = centralOff;
  while (p < centralOff + centralSize) {
    if (view.getUint32(p, true) !== SIG_CENTRAL) break;
    const method = view.getUint16(p + 10, true);
    const csize = view.getUint32(p + 20, true);
    const usize = view.getUint32(p + 24, true);
    const nameLen = view.getUint16(p + 28, true);
    const extraLen = view.getUint16(p + 30, true);
    const commentLen = view.getUint16(p + 32, true);
    const offset = view.getUint32(p + 42, true);
    const name = td.decode(u8.subarray(p + 46, p + 46 + nameLen));
    entries.push({ name, size: usize, csize, method, offset, isDir: name.endsWith("/") });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

export default function ZipExplorer() {
  const [entries, setEntries] = useState<ZipEntry[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setName(f.name);
    try {
      const buf = await f.arrayBuffer();
      setEntries(await readZip(buf));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
      setEntries([]);
    }
  };

  const total = entries.reduce((s, e) => s + e.size, 0);
  const ctotal = entries.reduce((s, e) => s + e.csize, 0);

  return (
    <ToolShell
      title="ZIP File Explorer"
      description="Inspect a .zip's central directory without extracting."
      about={
        <>
          Reads the End-of-Central-Directory record and walks the central directory to list every entry. Doesn&apos;t
          decompress — sizes are read from headers. Supports standard <code>store</code> and <code>deflate</code>;
          ZIP64 (4 GB+) and encrypted entries aren&apos;t handled by this minimal parser.
        </>
      }
    >
      <div className="space-y-3">
        <FileDropZone accept=".zip,application/zip" onFiles={onFiles}>
          <div><strong className="text-foreground">Drop a .zip</strong> here or click to pick.</div>
        </FileDropZone>
        {name && <div className="text-xs text-muted-foreground">{name} · {entries.length} entries · {(total / 1024).toFixed(1)} KB uncompressed · {(ctotal / 1024).toFixed(1)} KB compressed</div>}
        {error && <div className="text-sm text-destructive">{error}</div>}

        {entries.length > 0 && (
          <div className="max-h-[60vh] overflow-auto rounded-md border bg-card">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left">Name</th>
                  <th className="px-3 py-2 text-right">Size</th>
                  <th className="px-3 py-2 text-right">Packed</th>
                  <th className="px-3 py-2 text-right">Method</th>
                </tr>
              </thead>
              <tbody className="font-mono-editor">
                {entries.map((e) => (
                  <tr key={e.name + e.offset} className="border-t">
                    <td className="px-3 py-1">{e.isDir ? <span className="text-sky-300">{e.name}</span> : e.name}</td>
                    <td className="px-3 py-1 text-right">{e.size.toLocaleString()}</td>
                    <td className="px-3 py-1 text-right">{e.csize.toLocaleString()}</td>
                    <td className="px-3 py-1 text-right">{e.method === 0 ? "store" : e.method === 8 ? "deflate" : e.method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
