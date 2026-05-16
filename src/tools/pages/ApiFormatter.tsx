import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy } from "lucide-react";

const SAMPLE = `{"user":{"id":42,"name":"Ada","roles":["admin","editor"]},"meta":{"v":1,"ts":1710000000}}`;

export default function ApiFormatter() {
  const [text, setText] = useDraft("api-format", "input", SAMPLE);
  const [indent, setIndent] = useState(2);

  const formatted = useMemo(() => {
    try {
      const obj = JSON.parse(text);
      return JSON.stringify(obj, null, indent);
    } catch (e) {
      return e instanceof Error ? `// ${e.message}\n${text}` : text;
    }
  }, [text, indent]);

  const stats = useMemo(() => {
    try {
      const obj = JSON.parse(text);
      const flat = (v: unknown): number => {
        if (v === null || typeof v !== "object") return 1;
        return Object.values(v as object).reduce((n: number, x) => n + flat(x), 0);
      };
      return { bytes: new Blob([text]).size, leaves: flat(obj) };
    } catch {
      return null;
    }
  }, [text]);

  return (
    <ToolShell
      title="API Response Formatter"
      description="Paste a raw JSON response and get pretty-printed output."
      actions={
        <>
          <select
            className="h-8 rounded-md border bg-background px-2 text-xs"
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
            <option value={0}>Minified</option>
          </select>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(formatted)}>
            <Copy /> Copy
          </Button>
        </>
      }
    >
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Raw response</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label>Formatted</Label>
            {stats && (
              <span className="text-xs text-muted-foreground">
                {stats.bytes} bytes · {stats.leaves} leaf values
              </span>
            )}
          </div>
          <Textarea value={formatted} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
