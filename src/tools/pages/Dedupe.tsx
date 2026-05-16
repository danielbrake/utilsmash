import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard, downloadText } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy, Download } from "lucide-react";

const SAMPLE = `alice@example.com
Alice@example.com
bob@example.com
  alice@example.com
carol@example.com
bob@example.com`;

export default function Dedupe() {
  const [text, setText] = useDraft("dedupe", "input", SAMPLE);
  const [trim, setTrim] = useState(true);
  const [ignoreCase, setIgnoreCase] = useState(true);
  const [sort, setSort] = useState(false);

  const { unique, removed } = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    let r = 0;
    for (const raw of text.split(/\r?\n/)) {
      let key = raw;
      if (trim) key = key.trim();
      if (ignoreCase) key = key.toLowerCase();
      if (key === "") { out.push(""); continue; }
      if (seen.has(key)) { r++; continue; }
      seen.add(key);
      out.push(trim ? raw.trim() : raw);
    }
    let final = out.filter((s, i, arr) => !(s === "" && (arr[i + 1] === "" || i === arr.length - 1)));
    if (sort) final = [...final].sort((a, b) => a.localeCompare(b));
    return { unique: final.join("\n"), removed: r };
  }, [text, trim, ignoreCase, sort]);

  return (
    <ToolShell
      title="Data Deduplicator"
      description="Remove duplicate lines from text."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(unique)}><Copy /> Copy</Button>
          <Button size="sm" variant="outline" onClick={() => downloadText("dedup.txt", unique)}><Download /> Save</Button>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap gap-3 text-sm">
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} /> Trim whitespace</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} /> Ignore case</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={sort} onChange={(e) => setSort(e.target.checked)} /> Sort output</label>
        <span className="text-xs text-muted-foreground">Removed {removed} duplicates.</span>
      </div>
      <div className="grid h-[calc(100vh-14rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Input</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Unique</Label>
          <Textarea value={unique} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
