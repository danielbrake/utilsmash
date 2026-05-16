import { useEffect, useRef, useState } from "react";
import * as jdenticon from "jdenticon";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function Identicon() {
  const [text, setText] = useState("ada.lovelace@example.com\nalan.turing@example.com\nada.lovelace");
  const [size, setSize] = useState(128);
  const refs = useRef<(SVGSVGElement | null)[]>([]);

  const items = text.split(/\r?\n/).filter(Boolean);

  useEffect(() => {
    items.forEach((value, i) => {
      const svg = refs.current[i];
      if (svg) jdenticon.update(svg, value);
    });
  }, [text, size, items]);

  const download = (i: number) => {
    const svg = refs.current[i];
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    a.href = url; a.download = `identicon-${items[i].slice(0, 32).replace(/\W+/g, "_")}.svg`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolShell title="Identicon Generator" description="Deterministic avatars from any string — emails, usernames, IDs.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_2fr]">
        <div className="space-y-3">
          <div>
            <Label>Strings (one per line)</Label>
            <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[260px] font-mono-editor" />
          </div>
          <div>
            <Label>Size (px)</Label>
            <Input type="number" min={32} max={512} value={size} onChange={(e) => setSize(Math.max(32, Math.min(512, Number(e.target.value) || 128)))} className="mt-1 w-32" />
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          {items.map((s, i) => (
            <div key={i} className="rounded-md border bg-card p-3 text-center">
              <svg
                ref={(el) => { refs.current[i] = el; }}
                width={size}
                height={size}
                data-jdenticon-value={s}
              />
              <div className="mt-1 max-w-[220px] truncate font-mono-editor text-[11px] text-muted-foreground">{s}</div>
              <Button size="sm" variant="ghost" onClick={() => download(i)}>Download SVG</Button>
            </div>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
