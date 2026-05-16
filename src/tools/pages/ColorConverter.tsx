import { useEffect, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function hexToRgb(hex: string): [number, number, number] | null {
  const m = hex.trim().replace(/^#/, "");
  const s = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
  if (!/^[\da-f]{6}$/i.test(s)) return null;
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4;
    }
    h *= 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

export default function ColorConverter() {
  const [rgb, setRgb] = useState<[number, number, number]>([99, 102, 241]);
  const [hex, setHex] = useState("#6366f1");
  const [hsl, setHsl] = useState<[number, number, number]>(() => rgbToHsl(99, 102, 241));

  useEffect(() => {
    setHex(rgbToHex(...rgb));
    setHsl(rgbToHsl(...rgb));
  }, [rgb]);

  const setFromHex = (v: string) => {
    setHex(v);
    const r = hexToRgb(v);
    if (r) setRgb(r);
  };
  const setFromHsl = (i: number, v: number) => {
    const next = [...hsl] as [number, number, number];
    next[i] = v;
    setHsl(next);
    setRgb(hslToRgb(...next));
  };
  const setFromRgb = (i: number, v: number) => {
    const next = [...rgb] as [number, number, number];
    next[i] = v;
    setRgb(next);
  };

  return (
    <ToolShell title="Color Converter" description="Convert between HEX, RGB, and HSL with a live preview.">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <div className="rounded-md border" style={{ background: hex, minHeight: 240 }} aria-label="Preview" />
        <div className="space-y-5">
          <div>
            <Label>HEX</Label>
            <Input value={hex} onChange={(e) => setFromHex(e.target.value)} className="mt-1 font-mono-editor" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {(["R", "G", "B"] as const).map((k, i) => (
              <div key={k}>
                <Label>{k}</Label>
                <Input
                  type="number"
                  min={0}
                  max={255}
                  value={rgb[i]}
                  onChange={(e) => setFromRgb(i, Math.min(255, Math.max(0, Number(e.target.value) || 0)))}
                  className="mt-1 font-mono-editor"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {(["H", "S%", "L%"] as const).map((k, i) => (
              <div key={k}>
                <Label>{k}</Label>
                <Input
                  type="number"
                  min={0}
                  max={i === 0 ? 360 : 100}
                  value={hsl[i]}
                  onChange={(e) =>
                    setFromHsl(i, Math.min(i === 0 ? 360 : 100, Math.max(0, Number(e.target.value) || 0)))
                  }
                  className="mt-1 font-mono-editor"
                />
              </div>
            ))}
          </div>

          <div className="rounded-md border bg-card p-3 font-mono-editor text-xs">
            <div>hex: {hex}</div>
            <div>rgb({rgb.join(", ")})</div>
            <div>hsl({hsl[0]}, {hsl[1]}%, {hsl[2]}%)</div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
