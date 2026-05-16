import { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const FORMATS = ["CODE128", "CODE39", "EAN13", "EAN8", "UPC", "ITF", "MSI", "pharmacode"];

export default function Barcode() {
  const [value, setValue] = useState("DEVTOOLS-001");
  const [format, setFormat] = useState("CODE128");
  const [err, setErr] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (cancelled || !svgRef.current) return;
        setErr(null);
        JsBarcode(svgRef.current, value, {
          format,
          width: 2,
          height: 90,
          displayValue: true,
          background: "transparent",
          lineColor: "#ffffff",
        });
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "Failed");
      }
    })();
    return () => { cancelled = true; };
  }, [value, format]);

  const download = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([xml], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "barcode.svg"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolShell title="Barcode Generator" description="Generate 1D barcodes locally.">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <div>
            <Label>Value</Label>
            <Input value={value} onChange={(e) => setValue(e.target.value)} className="mt-1 font-mono-editor" />
          </div>
          <div>
            <Label>Format</Label>
            <select value={format} onChange={(e) => setFormat(e.target.value)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
              {FORMATS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          <Button variant="outline" onClick={download}>Download SVG</Button>
          {err && <div className="text-sm text-destructive">{err}</div>}
        </div>
        <div className="rounded-md border bg-card p-4">
          <svg ref={svgRef} />
        </div>
      </div>
    </ToolShell>
  );
}
