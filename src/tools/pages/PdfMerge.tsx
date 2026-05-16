import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2, MoveUp, MoveDown } from "lucide-react";
import { loadPdfLib } from "@/lib/pdf";
import { FileDropZone } from "@/components/FileDropZone";

interface PdfEntry { id: string; name: string; size: number; file: File }

export default function PdfMerge() {
  const [items, setItems] = useState<PdfEntry[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onFiles = (files: File[]) => {
    setItems((prev) => [
      ...prev,
      ...files
        .filter((f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name))
        .map((f) => ({ id: crypto.randomUUID(), name: f.name, size: f.size, file: f })),
    ]);
  };

  const move = (i: number, dir: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };
  const remove = (id: string) => setItems((prev) => prev.filter((p) => p.id !== id));

  const merge = async () => {
    if (items.length < 2) { setStatus("Pick at least 2 PDFs."); return; }
    setBusy(true);
    setStatus("Loading PDF library…");
    try {
      const { PDFDocument } = await loadPdfLib();
      setStatus("Merging…");
      const out = await PDFDocument.create();
      for (const it of items) {
        const bytes = new Uint8Array(await it.file.arrayBuffer());
        const src = await PDFDocument.load(bytes);
        const pages = await out.copyPages(src, src.getPageIndices());
        for (const p of pages) out.addPage(p);
      }
      const saved = await out.save();
      const blob = new Blob([saved as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "merged.pdf";
      a.click();
      URL.revokeObjectURL(url);
      setStatus(`Merged ${items.length} PDFs.`);
    } catch (e) {
      setStatus(e instanceof Error ? `Failed: ${e.message}` : "Failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolShell
      title="PDF Merger"
      description="Combine multiple PDFs into one file locally."
      about={
        <>
          Uses <code>pdf-lib</code>. Form fields, signatures, and JavaScript annotations are preserved by reference;
          page-level content is copied. Encrypted PDFs need the password unlocked first (pdf-lib won&apos;t decrypt
          them). Splitting a PDF works the same way — copy the pages you want and save a new document.
        </>
      }
    >
      <div className="space-y-4">
        <FileDropZone accept="application/pdf" multiple onFiles={onFiles}>
          <div><strong className="text-foreground">Drop PDFs</strong> here or click to add. Order them below before merging.</div>
        </FileDropZone>
        <Label className="hidden">Add PDFs</Label>

        <div className="rounded-md border bg-card">
          {items.length === 0 ? (
            <div className="p-4 text-sm text-muted-foreground">No PDFs added yet.</div>
          ) : (
            <ul>
              {items.map((it, i) => (
                <li key={it.id} className="flex items-center gap-2 border-b p-2 last:border-b-0">
                  <span className="w-8 text-right text-xs text-muted-foreground">{i + 1}.</span>
                  <span className="flex-1 truncate">{it.name}</span>
                  <span className="text-xs text-muted-foreground">{(it.size / 1024).toFixed(1)} KB</span>
                  <Button size="icon" variant="ghost" onClick={() => move(i, -1)}><MoveUp /></Button>
                  <Button size="icon" variant="ghost" onClick={() => move(i, 1)}><MoveDown /></Button>
                  <Button size="icon" variant="ghost" onClick={() => remove(it.id)}><Trash2 /></Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={merge} disabled={items.length < 2 || busy}>Merge & download</Button>
          {status && <span className="text-sm text-muted-foreground">{status}</span>}
        </div>
      </div>
    </ToolShell>
  );
}
