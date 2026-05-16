import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FileDropZone } from "@/components/FileDropZone";

type EC = "L" | "M" | "Q" | "H";

export default function Qr() {
  const [mode, setMode] = useState<"generate" | "scan">("generate");

  // generate
  const [text, setText] = useState("https://claude.com/claude-code");
  const [ec, setEc] = useState<EC>("M");
  const [size, setSize] = useState(280);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // scan
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanErr, setScanErr] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== "generate" || !canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, text || " ", {
      errorCorrectionLevel: ec,
      width: size,
      margin: 2,
      color: { dark: "#ffffff", light: "#0a0a0f" },
    });
  }, [mode, text, ec, size]);

  const onFiles = async (files: File[]) => {
    const file = files[0];
    setScanResult(null); setScanErr(null);
    if (!file) return;
    try {
      const bmp = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = bmp.width;
      canvas.height = bmp.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("No 2D context");
      ctx.drawImage(bmp, 0, 0);
      const data = ctx.getImageData(0, 0, bmp.width, bmp.height);
      const result = jsQR(data.data, data.width, data.height);
      if (!result) setScanErr("No QR code found.");
      else setScanResult(result.data);
    } catch (e) {
      setScanErr(e instanceof Error ? e.message : "Failed");
    }
  };

  const download = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/png");
    a.download = "qr.png";
    a.click();
  };

  return (
    <ToolShell title="QR Code" description="Generate a QR code or scan one from an image locally.">
      <div className="mb-3 flex gap-2">
        <Button size="sm" variant={mode === "generate" ? "default" : "outline"} onClick={() => setMode("generate")}>Generate</Button>
        <Button size="sm" variant={mode === "scan" ? "default" : "outline"} onClick={() => setMode("scan")}>Scan from image</Button>
      </div>

      {mode === "generate" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto]">
          <div className="space-y-3">
            <div>
              <Label>Text or URL</Label>
              <Input value={text} onChange={(e) => setText(e.target.value)} className="mt-1" />
            </div>
            <div className="flex gap-3">
              <div>
                <Label>Error correction</Label>
                <select value={ec} onChange={(e) => setEc(e.target.value as EC)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
                  <option value="L">L (7%)</option>
                  <option value="M">M (15%)</option>
                  <option value="Q">Q (25%)</option>
                  <option value="H">H (30%)</option>
                </select>
              </div>
              <div>
                <Label>Size</Label>
                <Input type="number" value={size} onChange={(e) => setSize(Math.max(80, Math.min(800, Number(e.target.value) || 0)))} className="mt-1 w-24" />
              </div>
            </div>
            <Button onClick={download} variant="outline">Download PNG</Button>
          </div>
          <canvas ref={canvasRef} className="rounded-md border bg-card" />
        </div>
      ) : (
        <div className="space-y-3">
          <FileDropZone accept="image/*" onFiles={onFiles}>
            <div><strong className="text-foreground">Drop an image</strong> with a QR code here or click to pick.</div>
          </FileDropZone>
          {scanResult && (
            <div className="rounded-md border bg-card p-3 text-sm">
              <div className="text-xs text-muted-foreground">Decoded:</div>
              <div className="mt-1 break-all font-mono-editor">{scanResult}</div>
            </div>
          )}
          {scanErr && <div className="text-sm text-destructive">{scanErr}</div>}
        </div>
      )}
    </ToolShell>
  );
}
