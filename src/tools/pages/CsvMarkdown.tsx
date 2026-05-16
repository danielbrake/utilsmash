import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { ArrowLeftRight, Copy } from "lucide-react";

const CSV = `name,role,since
Alice,admin,2024
Bob,editor,2025
Carol,viewer,2023`;

function splitCsv(text: string): string[][] {
  const rows: string[][] = [];
  let cur: string[] = [];
  let field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i+1] === '"') { field += '"'; i++; } else q = false; } else field += c; }
    else if (c === '"') q = true;
    else if (c === ",") { cur.push(field); field = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i+1] === "\n") i++; cur.push(field); rows.push(cur); cur = []; field = ""; }
    else field += c;
  }
  if (field || cur.length) { cur.push(field); rows.push(cur); }
  return rows.filter((r) => r.some((c) => c !== ""));
}

function csvToMd(text: string): string {
  const rows = splitCsv(text);
  if (rows.length === 0) return "";
  const widths = rows[0].map((_, c) => Math.max(...rows.map((r) => (r[c] ?? "").length)));
  const fmt = (r: string[]) => "| " + r.map((c, i) => (c ?? "").padEnd(widths[i])).join(" | ") + " |";
  const sep = "| " + widths.map((w) => "-".repeat(Math.max(3, w))).join(" | ") + " |";
  return [fmt(rows[0]), sep, ...rows.slice(1).map(fmt)].join("\n");
}

function mdToCsv(text: string): string {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().startsWith("|"));
  if (lines.length < 2) return "";
  const parse = (line: string) =>
    line.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
  const rows = lines.filter((l, i) => i !== 1).map(parse);
  return rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(",")).join("\n");
}

export default function CsvMarkdown() {
  const [mode, setMode] = useState<"csv→md" | "md→csv">("csv→md");
  const [input, setInput] = useDraft("csv-md", "input", CSV);

  const output = useMemo(() => (mode === "csv→md" ? csvToMd(input) : mdToCsv(input)), [mode, input]);

  const swap = () => {
    setMode(mode === "csv→md" ? "md→csv" : "csv→md");
    setInput(output);
  };

  return (
    <ToolShell
      title="CSV ↔ Markdown table"
      description="Round-trip between CSV and pipe-style Markdown tables."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={swap}><ArrowLeftRight /> Swap</Button>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}><Copy /> Copy</Button>
        </>
      }
    >
      <div className="mb-3 flex gap-2">
        <Button size="sm" variant={mode === "csv→md" ? "default" : "outline"} onClick={() => setMode("csv→md")}>CSV → Markdown</Button>
        <Button size="sm" variant={mode === "md→csv" ? "default" : "outline"} onClick={() => setMode("md→csv")}>Markdown → CSV</Button>
      </div>
      <div className="grid h-[calc(100vh-14rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>{mode === "csv→md" ? "CSV" : "Markdown"}</Label>
          <Textarea value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>{mode === "csv→md" ? "Markdown" : "CSV"}</Label>
          <Textarea value={output} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
