import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { copyToClipboard, downloadText } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy, Download } from "lucide-react";

function parseCsv(text: string, delim: string): string[][] {
  const rows: string[][] = [];
  let cur: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === delim) {
      cur.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      cur.push(field);
      rows.push(cur);
      cur = [];
      field = "";
    } else field += c;
  }
  if (field.length > 0 || cur.length > 0) {
    cur.push(field);
    rows.push(cur);
  }
  return rows.filter((r) => r.length > 0 && !(r.length === 1 && r[0] === ""));
}

const SAMPLE = `name,age,city
Alice,30,Seattle
Bob,25,"Portland, OR"
Carol,42,Brooklyn`;

export default function CsvToJson() {
  const [text, setText] = useDraft("csv-to-json", "input", SAMPLE);
  const [delim, setDelim] = useState(",");
  const [headers, setHeaders] = useState(true);

  const json = useMemo(() => {
    try {
      const rows = parseCsv(text, delim || ",");
      if (rows.length === 0) return "[]";
      if (headers) {
        const [head, ...rest] = rows;
        const out = rest.map((r) =>
          Object.fromEntries(head.map((h, i) => [h, r[i] ?? null]))
        );
        return JSON.stringify(out, null, 2);
      }
      return JSON.stringify(rows, null, 2);
    } catch (e) {
      return e instanceof Error ? `// ${e.message}` : "// error";
    }
  }, [text, delim, headers]);

  return (
    <ToolShell
      title="CSV → JSON Converter"
      description="Convert delimited data to JSON. Handles quoted fields and embedded commas."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(json)}>
            <Copy /> Copy
          </Button>
          <Button size="sm" variant="outline" onClick={() => downloadText("data.json", json, "application/json")}>
            <Download /> Save
          </Button>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="w-32">
          <Label>Delimiter</Label>
          <Input value={delim} onChange={(e) => setDelim(e.target.value)} maxLength={3} className="mt-1" />
        </div>
        <label className="mb-1 inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={headers} onChange={(e) => setHeaders(e.target.checked)} />
          First row is headers
        </label>
      </div>
      <div className="grid h-[calc(100vh-16rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>CSV input</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>JSON output</Label>
          <Textarea value={json} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
