import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy } from "lucide-react";

type Order = "asc" | "desc" | "shuffle" | "reverse" | "length-asc" | "length-desc" | "natural-asc" | "natural-desc";

const SAMPLE = `apple
Banana
cherry 10
cherry 2
cherry 9
Apple
banana
`;

function naturalCmp(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

export default function SortLines() {
  const [text, setText] = useDraft("sort-lines", "input", SAMPLE);
  const [order, setOrder] = useState<Order>("asc");
  const [unique, setUnique] = useState(false);
  const [trim, setTrim] = useState(true);
  const [ignoreCase, setIgnoreCase] = useState(false);

  const output = useMemo(() => {
    let lines = text.split(/\r?\n/);
    if (trim) lines = lines.map((l) => l.trim());
    if (unique) {
      const seen = new Set<string>();
      lines = lines.filter((l) => {
        const k = ignoreCase ? l.toLowerCase() : l;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    }
    const cmp = (a: string, b: string) => {
      const A = ignoreCase ? a.toLowerCase() : a;
      const B = ignoreCase ? b.toLowerCase() : b;
      return A < B ? -1 : A > B ? 1 : 0;
    };
    switch (order) {
      case "asc": lines = lines.slice().sort(cmp); break;
      case "desc": lines = lines.slice().sort((a, b) => -cmp(a, b)); break;
      case "natural-asc": lines = lines.slice().sort(naturalCmp); break;
      case "natural-desc": lines = lines.slice().sort((a, b) => -naturalCmp(a, b)); break;
      case "length-asc": lines = lines.slice().sort((a, b) => a.length - b.length); break;
      case "length-desc": lines = lines.slice().sort((a, b) => b.length - a.length); break;
      case "reverse": lines = lines.slice().reverse(); break;
      case "shuffle": {
        lines = lines.slice();
        for (let i = lines.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [lines[i], lines[j]] = [lines[j], lines[i]];
        }
        break;
      }
    }
    return lines.join("\n");
  }, [text, order, unique, trim, ignoreCase]);

  return (
    <ToolShell
      title="Sort / Shuffle Lines"
      description="Sort, dedupe, shuffle, or reverse a list of lines."
      actions={<Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}><Copy /> Copy</Button>}
    >
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div>
          <Label>Order</Label>
          <select value={order} onChange={(e) => setOrder(e.target.value as Order)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
            <option value="asc">A → Z</option>
            <option value="desc">Z → A</option>
            <option value="natural-asc">Natural A → Z (file2 before file10)</option>
            <option value="natural-desc">Natural Z → A</option>
            <option value="length-asc">Shortest first</option>
            <option value="length-desc">Longest first</option>
            <option value="reverse">Reverse order</option>
            <option value="shuffle">Shuffle</option>
          </select>
        </div>
        <label className="mb-2 inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} /> Unique</label>
        <label className="mb-2 inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} /> Trim</label>
        <label className="mb-2 inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} /> Ignore case</label>
      </div>
      <div className="grid h-[calc(100vh-14rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Input</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Output</Label>
          <Textarea value={output} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
