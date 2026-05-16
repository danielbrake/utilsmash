import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { copyToClipboard, downloadText } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy, Download } from "lucide-react";

const SAMPLE = `name, email,  age
Alice, alice@example.com, 30
alice, alice@example.com , 30
Bob,  bob@example.com ,
,,
Carol,Carol@Example.COM,42
Carol, carol@example.com, 42`;

function splitCsv(text: string, delim: string): string[][] {
  const rows: string[][] = [];
  let cur: string[] = [];
  let field = "";
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
      else field += c;
    } else if (c === '"') inQ = true;
    else if (c === delim) { cur.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      cur.push(field);
      rows.push(cur);
      cur = [];
      field = "";
    } else field += c;
  }
  if (field || cur.length) { cur.push(field); rows.push(cur); }
  return rows;
}

function joinCsv(rows: string[][], delim: string): string {
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return rows.map((r) => r.map(esc).join(delim)).join("\n");
}

export default function CsvCleaner() {
  const [text, setText] = useDraft("csv-clean", "input", SAMPLE);
  const [delim, setDelim] = useState(",");
  const [trim, setTrim] = useState(true);
  const [dropEmpty, setDropEmpty] = useState(true);
  const [dedupe, setDedupe] = useState(true);
  const [lowerEmail, setLowerEmail] = useState(true);

  const { cleaned, stats } = useMemo(() => {
    const rows = splitCsv(text, delim || ",");
    if (rows.length === 0) return { cleaned: "", stats: { before: 0, after: 0 } };
    const [head, ...body] = rows;
    const cleanedHead = trim ? head.map((c) => c.trim()) : head;
    let out = body;
    if (trim) out = out.map((r) => r.map((c) => c.trim()));
    if (dropEmpty) out = out.filter((r) => r.some((c) => c.length > 0));
    if (lowerEmail) {
      const emailIdx = cleanedHead.findIndex((h) => /email/i.test(h));
      if (emailIdx >= 0) out = out.map((r) => r.map((c, i) => (i === emailIdx ? c.toLowerCase() : c)));
    }
    if (dedupe) {
      const seen = new Set<string>();
      out = out.filter((r) => {
        const k = r.join("");
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    }
    return {
      cleaned: joinCsv([cleanedHead, ...out], delim || ","),
      stats: { before: body.length, after: out.length },
    };
  }, [text, delim, trim, dropEmpty, dedupe, lowerEmail]);

  return (
    <ToolShell
      title="CSV Cleaner"
      description="Trim, dedupe, normalize, and drop empty rows."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(cleaned)}><Copy /> Copy</Button>
          <Button size="sm" variant="outline" onClick={() => downloadText("clean.csv", cleaned, "text/csv")}><Download /> Save</Button>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div className="w-24">
          <Label>Delimiter</Label>
          <Input value={delim} onChange={(e) => setDelim(e.target.value)} className="mt-1" maxLength={3} />
        </div>
        <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} /> Trim whitespace</label>
        <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={dropEmpty} onChange={(e) => setDropEmpty(e.target.checked)} /> Drop empty rows</label>
        <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={dedupe} onChange={(e) => setDedupe(e.target.checked)} /> Dedupe rows</label>
        <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={lowerEmail} onChange={(e) => setLowerEmail(e.target.checked)} /> Lowercase email column</label>
      </div>
      <div className="grid h-[calc(100vh-16rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Input ({stats.before} rows)</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Cleaned ({stats.after} rows)</Label>
          <Textarea value={cleaned} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
