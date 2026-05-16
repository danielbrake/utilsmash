import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy } from "lucide-react";

type Mode = "tsv→json" | "json→tsv" | "fixed→json";

const TSV = `id\tname\temail
1\tAda\tada@example.com
2\tBob\tbob@example.com`;

const FIXED = `001 Ada Lovelace      ada@example.com
002 Bob Bobson         bob@example.com
003 Carol Diaz         carol@example.com`;

function splitTsv(text: string): string[][] {
  return text.split(/\r?\n/).filter(Boolean).map((line) => line.split("\t"));
}

function tsvToJson(text: string): string {
  const rows = splitTsv(text);
  if (rows.length === 0) return "[]";
  const [h, ...r] = rows;
  const out = r.map((row) => Object.fromEntries(h.map((k, i) => [k, row[i] ?? null])));
  return JSON.stringify(out, null, 2);
}

function jsonToTsv(text: string): string {
  const arr = JSON.parse(text);
  if (!Array.isArray(arr)) throw new Error("Expected an array of objects");
  const cols = Array.from(new Set(arr.flatMap((r) => Object.keys(r as Record<string, unknown>))));
  const out: string[] = [cols.join("\t")];
  for (const r of arr) {
    out.push(cols.map((c) => {
      const v = (r as Record<string, unknown>)[c];
      return v === null || v === undefined ? "" : String(v).replace(/\t/g, "    ").replace(/\r?\n/g, " ");
    }).join("\t"));
  }
  return out.join("\n");
}

function fixedToJson(text: string, widthsStr: string): string {
  const widths = widthsStr.split(/[,\s]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0);
  if (widths.length === 0) throw new Error("Enter column widths, comma- or space-separated");
  const lines = text.split(/\r?\n/).filter(Boolean);
  const rows = lines.map((line) => {
    const fields: string[] = [];
    let pos = 0;
    for (const w of widths) {
      fields.push(line.slice(pos, pos + w).trim());
      pos += w;
    }
    if (pos < line.length) fields.push(line.slice(pos).trim());
    return fields;
  });
  return JSON.stringify(rows, null, 2);
}

export default function TsvFixed() {
  const [mode, setMode] = useState<Mode>("tsv→json");
  const [text, setText] = useDraft("tsv-fixed", "input", TSV);
  const [widths, setWidths] = useState("3, 20, 30");

  const output = useMemo(() => {
    try {
      if (mode === "tsv→json") return tsvToJson(text);
      if (mode === "json→tsv") return jsonToTsv(text);
      return fixedToJson(text, widths);
    } catch (e) {
      return e instanceof Error ? `// ${e.message}` : "// error";
    }
  }, [mode, text, widths]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setText(m === "fixed→json" ? FIXED : m === "json→tsv" ? `[{"id":1,"name":"Ada"}]` : TSV);
  };

  return (
    <ToolShell
      title="TSV / Fixed-Width Converter"
      description="Tab-separated values and fixed-width column files ↔ JSON."
      actions={<Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}><Copy /> Copy</Button>}
    >
      <div className="mb-3 flex flex-wrap gap-2">
        <Button size="sm" variant={mode === "tsv→json" ? "default" : "outline"} onClick={() => switchMode("tsv→json")}>TSV → JSON</Button>
        <Button size="sm" variant={mode === "json→tsv" ? "default" : "outline"} onClick={() => switchMode("json→tsv")}>JSON → TSV</Button>
        <Button size="sm" variant={mode === "fixed→json" ? "default" : "outline"} onClick={() => switchMode("fixed→json")}>Fixed-width → JSON</Button>
        {mode === "fixed→json" && (
          <div className="ml-2 flex items-end gap-2">
            <div><Label>Widths</Label><Input value={widths} onChange={(e) => setWidths(e.target.value)} className="mt-1 w-44 font-mono-editor" placeholder="3, 20, 30" /></div>
          </div>
        )}
      </div>
      <div className="grid h-[calc(100vh-16rem)] grid-cols-1 gap-4 lg:grid-cols-2">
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
