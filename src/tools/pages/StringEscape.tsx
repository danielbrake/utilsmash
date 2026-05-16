import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy } from "lucide-react";

type Op =
  | "json-escape" | "json-unescape"
  | "html-escape" | "html-unescape"
  | "url-encode" | "url-decode"
  | "url-encode-component" | "url-decode-component"
  | "shell-escape" | "regex-escape";

function htmlEsc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]!));
}
function htmlUnesc(s: string) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)));
}

function apply(op: Op, s: string): string {
  try {
    switch (op) {
      case "json-escape": return JSON.stringify(s).slice(1, -1);
      case "json-unescape": return JSON.parse(`"${s}"`);
      case "html-escape": return htmlEsc(s);
      case "html-unescape": return htmlUnesc(s);
      case "url-encode": return encodeURI(s);
      case "url-decode": return decodeURI(s);
      case "url-encode-component": return encodeURIComponent(s);
      case "url-decode-component": return decodeURIComponent(s);
      case "shell-escape": return `'${s.replace(/'/g, "'\\''")}'`;
      case "regex-escape": return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
  } catch (e) {
    return e instanceof Error ? `Error: ${e.message}` : "Error";
  }
}

const OPS: { value: Op; label: string }[] = [
  { value: "json-escape", label: "JSON escape" },
  { value: "json-unescape", label: "JSON unescape" },
  { value: "html-escape", label: "HTML escape" },
  { value: "html-unescape", label: "HTML unescape" },
  { value: "url-encode", label: "URL encode (path)" },
  { value: "url-decode", label: "URL decode (path)" },
  { value: "url-encode-component", label: "URL encode (component)" },
  { value: "url-decode-component", label: "URL decode (component)" },
  { value: "shell-escape", label: "Shell single-quote" },
  { value: "regex-escape", label: "Regex escape" },
];

export default function StringEscape() {
  const [op, setOp] = useState<Op>("json-escape");
  const [input, setInput] = useDraft("escape", "input", `Tab\there\nand "quotes" with <html>`);

  const output = useMemo(() => apply(op, input), [op, input]);

  return (
    <ToolShell
      title="String Escape / Unescape"
      description="Escape and unescape for JSON, HTML, URL, shell, and regex."
      actions={
        <Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}>
          <Copy /> Copy
        </Button>
      }
    >
      <div className="mb-3">
        <Label>Operation</Label>
        <select value={op} onChange={(e) => setOp(e.target.value as Op)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
          {OPS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>Input</Label>
          <Textarea value={input} onChange={(e) => setInput(e.target.value)} className="mt-1 min-h-[260px]" />
        </div>
        <div>
          <Label>Output</Label>
          <Textarea value={output} readOnly className="mt-1 min-h-[260px]" />
        </div>
      </div>
    </ToolShell>
  );
}
