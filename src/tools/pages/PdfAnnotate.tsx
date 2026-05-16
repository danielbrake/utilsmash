import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { loadPdfLib } from "@/lib/pdf";
import { FileDropZone } from "@/components/FileDropZone";

export default function PdfAnnotate() {
  const [file, setFile] = useState<File | null>(null);
  const [page, setPage] = useState(1);
  const [x, setX] = useState(50);
  const [y, setY] = useState(50);
  const [size, setSize] = useState(14);
  const [text, setText] = useState("Reviewed by ___");
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    if (!file) { setStatus("Pick a PDF first."); return; }
    setBusy(true);
    setStatus("Loading PDF library…");
    try {
      const { PDFDocument } = await loadPdfLib();
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(bytes);
      const count = doc.getPageCount?.() ?? 0;
      const idx = Math.min(Math.max(1, page), count) - 1;
      const pg = doc.getPage?.(idx);
      if (!pg) throw new Error("Page not found");
      pg.drawText(text, { x, y, size });
      const saved = await doc.save();
      const blob = new Blob([saved as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name.replace(/\.pdf$/i, "") + ".annotated.pdf";
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Annotated PDF downloaded.");
    } catch (e) {
      setStatus(e instanceof Error ? `Failed: ${e.message}` : "Failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolShell title="PDF Annotator" description="Stamp a text note at a coordinate on a chosen page.">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-3">
          <div>
            <FileDropZone accept="application/pdf" onFiles={(files) => setFile(files[0] ?? null)}>
              <div><strong className="text-foreground">Drop a PDF</strong> here or click to pick.</div>
            </FileDropZone>
            {file && <div className="mt-1 text-xs text-muted-foreground">{file.name} · {(file.size / 1024).toFixed(1)} KB</div>}
          </div>
          <div>
            <Label>Annotation text</Label>
            <Input value={text} onChange={(e) => setText(e.target.value)} className="mt-1" />
          </div>
          <div className="grid grid-cols-4 gap-2">
            <div><Label>Page</Label><Input type="number" value={page} onChange={(e) => setPage(Number(e.target.value) || 1)} className="mt-1" /></div>
            <div><Label>X</Label><Input type="number" value={x} onChange={(e) => setX(Number(e.target.value) || 0)} className="mt-1" /></div>
            <div><Label>Y</Label><Input type="number" value={y} onChange={(e) => setY(Number(e.target.value) || 0)} className="mt-1" /></div>
            <div><Label>Size</Label><Input type="number" value={size} onChange={(e) => setSize(Number(e.target.value) || 0)} className="mt-1" /></div>
          </div>
          <Button onClick={apply} disabled={!file || busy}>Apply & download</Button>
          {status && <div className="text-sm text-muted-foreground">{status}</div>}
        </div>
        <div className="rounded-md border bg-card p-4 text-sm text-muted-foreground">
          <p>Coordinates are in PDF points: origin <em>(0, 0)</em> is the <strong>bottom-left</strong>. A US Letter page is 612 × 792 pt.</p>
          <p className="mt-2">
            For richer annotations (boxes, highlights, multi-page), extend this page to call additional methods on the <code>pdf-lib</code> page object.
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
