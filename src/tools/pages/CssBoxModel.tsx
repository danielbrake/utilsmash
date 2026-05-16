import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";

interface Box {
  width: number; height: number;
  pt: number; pr: number; pb: number; pl: number;
  bt: number; br: number; bb: number; bl: number;
  mt: number; mr: number; mb: number; ml: number;
}

const DEFAULT: Box = {
  width: 200, height: 100,
  pt: 16, pr: 16, pb: 16, pl: 16,
  bt: 4, br: 4, bb: 4, bl: 4,
  mt: 24, mr: 24, mb: 24, ml: 24,
};

export default function CssBoxModel() {
  const [b, setB] = useState<Box>(DEFAULT);

  const upd = (k: keyof Box, v: number) => setB({ ...b, [k]: v });

  const css = `width: ${b.width}px;
height: ${b.height}px;
padding: ${b.pt}px ${b.pr}px ${b.pb}px ${b.pl}px;
border: ${b.bt}px solid;
margin: ${b.mt}px ${b.mr}px ${b.mb}px ${b.ml}px;`;

  const num = (label: string, k: keyof Box) => (
    <div>
      <Label>{label}</Label>
      <Input
        type="number"
        value={b[k]}
        onChange={(e) => upd(k, Math.max(0, Number(e.target.value) || 0))}
        className="mt-1"
      />
    </div>
  );

  return (
    <ToolShell
      title="CSS Box Model Visualizer"
      description="Adjust margin / border / padding and see the resulting box."
      actions={
        <Button size="sm" variant="outline" onClick={() => copyToClipboard(css)}>
          <Copy /> Copy CSS
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {num("Width", "width")}
            {num("Height", "height")}
          </div>
          <div>
            <Label>Margin (T R B L)</Label>
            <div className="mt-1 grid grid-cols-4 gap-2">
              {num("T", "mt")}{num("R", "mr")}{num("B", "mb")}{num("L", "ml")}
            </div>
          </div>
          <div>
            <Label>Border (T R B L)</Label>
            <div className="mt-1 grid grid-cols-4 gap-2">
              {num("T", "bt")}{num("R", "br")}{num("B", "bb")}{num("L", "bl")}
            </div>
          </div>
          <div>
            <Label>Padding (T R B L)</Label>
            <div className="mt-1 grid grid-cols-4 gap-2">
              {num("T", "pt")}{num("R", "pr")}{num("B", "pb")}{num("L", "pl")}
            </div>
          </div>
          <pre className="rounded-md border bg-card p-3 font-mono-editor text-xs">{css}</pre>
        </div>

        <div className="grid place-items-center rounded-md border bg-card p-6 overflow-auto">
          <div className="bg-amber-500/20 p-2 text-xs text-amber-300" style={{ padding: `${b.mt}px ${b.mr}px ${b.mb}px ${b.ml}px` }}>
            margin
            <div className="bg-violet-500/30 text-xs text-violet-100" style={{ padding: `${b.bt}px ${b.br}px ${b.bb}px ${b.bl}px` }}>
              border
              <div className="bg-emerald-500/30 text-xs text-emerald-100" style={{ padding: `${b.pt}px ${b.pr}px ${b.pb}px ${b.pl}px` }}>
                padding
                <div
                  className="grid place-items-center bg-sky-500/40 text-xs text-sky-50"
                  style={{ width: b.width, height: b.height }}
                >
                  content {b.width}×{b.height}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
