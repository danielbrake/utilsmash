import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy } from "lucide-react";

type LineEnding = "keep" | "lf" | "crlf" | "cr";

export default function Whitespace() {
  const [text, setText] = useDraft("whitespace", "input", "﻿Line with trailing spaces   \nLine\twith\ttabs\n\n\nLine with    multiple   spaces\n");
  const [trimTrailing, setTrimTrailing] = useState(true);
  const [trimLeading, setTrimLeading] = useState(false);
  const [stripBom, setStripBom] = useState(true);
  const [tabsToSpaces, setTabsToSpaces] = useState(true);
  const [tabSize, setTabSize] = useState(2);
  const [collapseRuns, setCollapseRuns] = useState(false);
  const [collapseBlankLines, setCollapseBlankLines] = useState(false);
  const [lineEnding, setLineEnding] = useState<LineEnding>("lf");

  const output = useMemo(() => {
    let s = text;
    if (stripBom) s = s.replace(/^﻿/, "");
    if (tabsToSpaces) s = s.replace(/\t/g, " ".repeat(tabSize));
    let lines = s.split(/\r\n|\r|\n/);
    if (trimLeading) lines = lines.map((l) => l.replace(/^\s+/, ""));
    if (trimTrailing) lines = lines.map((l) => l.replace(/\s+$/, ""));
    if (collapseRuns) lines = lines.map((l) => l.replace(/ {2,}/g, " "));
    if (collapseBlankLines) {
      const out: string[] = [];
      let blank = false;
      for (const l of lines) {
        if (l === "") {
          if (!blank) out.push(l);
          blank = true;
        } else { out.push(l); blank = false; }
      }
      lines = out;
    }
    const sep = lineEnding === "lf" ? "\n" : lineEnding === "crlf" ? "\r\n" : lineEnding === "cr" ? "\r" : "\n";
    return lineEnding === "keep" ? s.split(/\r\n|\r|\n/).join("\n") : lines.join(sep);
  }, [text, trimTrailing, trimLeading, stripBom, tabsToSpaces, tabSize, collapseRuns, collapseBlankLines, lineEnding]);

  const visualize = (s: string) =>
    s.replace(/ /g, "·").replace(/\t/g, "→   ").replace(/\r/g, "␍").replace(/\n/g, "¶\n");

  return (
    <ToolShell
      title="Whitespace Normalizer"
      description="Trim trailing/leading spaces, strip BOM, swap tabs↔spaces, fix line endings."
      actions={<Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}><Copy /> Copy</Button>}
    >
      <div className="mb-3 flex flex-wrap gap-3 text-sm">
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={stripBom} onChange={(e) => setStripBom(e.target.checked)} /> Strip BOM</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={trimTrailing} onChange={(e) => setTrimTrailing(e.target.checked)} /> Trim trailing</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={trimLeading} onChange={(e) => setTrimLeading(e.target.checked)} /> Trim leading</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={tabsToSpaces} onChange={(e) => setTabsToSpaces(e.target.checked)} /> Tabs → spaces</label>
        <label className="inline-flex items-center gap-2 text-xs">Tab size <input type="number" value={tabSize} onChange={(e) => setTabSize(Number(e.target.value) || 1)} className="h-7 w-14 rounded border bg-background px-1" /></label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={collapseRuns} onChange={(e) => setCollapseRuns(e.target.checked)} /> Collapse runs of spaces</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={collapseBlankLines} onChange={(e) => setCollapseBlankLines(e.target.checked)} /> Collapse blank lines</label>
        <label className="inline-flex items-center gap-2 text-xs">EOL
          <select value={lineEnding} onChange={(e) => setLineEnding(e.target.value as LineEnding)} className="h-7 rounded border bg-background px-1">
            <option value="lf">LF (\n)</option><option value="crlf">CRLF (\r\n)</option><option value="cr">CR (\r)</option><option value="keep">keep</option>
          </select>
        </label>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>Input</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[220px]" />
          <Label className="mt-3 block">Visualized input</Label>
          <pre className="mt-1 max-h-32 overflow-auto rounded border bg-card p-2 font-mono-editor text-xs text-muted-foreground">{visualize(text)}</pre>
        </div>
        <div>
          <Label>Output</Label>
          <Textarea value={output} readOnly className="mt-1 min-h-[220px]" />
          <Label className="mt-3 block">Visualized output</Label>
          <pre className="mt-1 max-h-32 overflow-auto rounded border bg-card p-2 font-mono-editor text-xs text-muted-foreground">{visualize(output)}</pre>
        </div>
      </div>
    </ToolShell>
  );
}
