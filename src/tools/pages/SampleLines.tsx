import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy, RefreshCw } from "lucide-react";

export default function SampleLines() {
  const [text, setText] = useState("apple\nbanana\ncherry\ndate\nelderberry\nfig\ngrape\nhoneydew\nkiwi\nlemon");
  const [n, setN] = useState(3);
  const [withReplacement, setWithReplacement] = useState(false);
  const [tick, setTick] = useState(0);

  const lines = useMemo(() => text.split(/\r?\n/).filter(Boolean), [text]);

  const sampled = useMemo(() => {
    void tick;
    const out: string[] = [];
    if (lines.length === 0 || n <= 0) return out;
    if (withReplacement) {
      for (let i = 0; i < n; i++) out.push(lines[Math.floor(Math.random() * lines.length)]);
      return out;
    }
    // Fisher-Yates partial
    const pool = lines.slice();
    const take = Math.min(n, pool.length);
    for (let i = 0; i < take; i++) {
      const j = i + Math.floor(Math.random() * (pool.length - i));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, take);
  }, [lines, n, withReplacement, tick]);

  return (
    <ToolShell
      title="Random Sample / Reverse"
      description="Take a random subset of lines, with or without replacement."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw /> Re-roll</Button>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(sampled.join("\n"))}><Copy /> Copy</Button>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div className="w-32"><Label>Sample size</Label><Input type="number" value={n} onChange={(e) => setN(Math.max(0, Number(e.target.value) || 0))} className="mt-1" /></div>
        <label className="mb-2 inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={withReplacement} onChange={(e) => setWithReplacement(e.target.checked)} /> With replacement</label>
        <span className="mb-2 text-xs text-muted-foreground">{lines.length} input lines</span>
      </div>
      <div className="grid h-[calc(100vh-14rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Lines</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Sample</Label>
          <Textarea value={sampled.join("\n")} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
