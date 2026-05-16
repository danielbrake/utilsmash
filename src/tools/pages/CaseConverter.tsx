import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy } from "lucide-react";

function words(s: string): string[] {
  return s
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/[_\-.]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const CASES = [
  { name: "camelCase", fn: (s: string) => { const w = words(s); return w.length ? w[0].toLowerCase() + w.slice(1).map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase()).join("") : ""; } },
  { name: "PascalCase", fn: (s: string) => words(s).map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase()).join("") },
  { name: "snake_case", fn: (s: string) => words(s).map((x) => x.toLowerCase()).join("_") },
  { name: "SCREAMING_SNAKE_CASE", fn: (s: string) => words(s).map((x) => x.toUpperCase()).join("_") },
  { name: "kebab-case", fn: (s: string) => words(s).map((x) => x.toLowerCase()).join("-") },
  { name: "Title Case", fn: (s: string) => words(s).map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase()).join(" ") },
  { name: "Sentence case", fn: (s: string) => { const w = words(s); return w.length ? w[0][0].toUpperCase() + w[0].slice(1).toLowerCase() + (w.length > 1 ? " " + w.slice(1).map((x) => x.toLowerCase()).join(" ") : "") : ""; } },
  { name: "lowercase", fn: (s: string) => s.toLowerCase() },
  { name: "UPPERCASE", fn: (s: string) => s.toUpperCase() },
  { name: "dot.case", fn: (s: string) => words(s).map((x) => x.toLowerCase()).join(".") },
  { name: "path/case", fn: (s: string) => words(s).map((x) => x.toLowerCase()).join("/") },
];

export default function CaseConverter() {
  const [text, setText] = useState("Convert this Sample Text to ANY case");

  const out = useMemo(() => CASES.map((c) => ({ name: c.name, value: c.fn(text) })), [text]);

  return (
    <ToolShell title="Text Case Converter" description="Convert between common identifier and text cases.">
      <div>
        <Label>Input</Label>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[120px]" />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {out.map((c) => (
          <div key={c.name} className="rounded-md border bg-card p-3">
            <div className="mb-1 flex items-center justify-between">
              <Label>{c.name}</Label>
              <Button size="icon" variant="ghost" onClick={() => copyToClipboard(c.value)}>
                <Copy />
              </Button>
            </div>
            <div className="font-mono-editor text-xs break-words">{c.value || <span className="text-muted-foreground">(empty)</span>}</div>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
