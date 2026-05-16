import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy } from "lucide-react";

interface Schema {
  type?: string | string[];
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
  enum?: unknown[];
  format?: string;
  $schema?: string;
}

function jtype(v: unknown): string {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  return typeof v;
}

function format(v: string): string | undefined {
  if (/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(v)) return "email";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) return "date-time";
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return "date";
  if (/^https?:\/\//.test(v)) return "uri";
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)) return "uuid";
  return undefined;
}

function infer(value: unknown): Schema {
  const t = jtype(value);
  if (t === "object") {
    const obj = value as Record<string, unknown>;
    const properties: Record<string, Schema> = {};
    for (const k of Object.keys(obj)) properties[k] = infer(obj[k]);
    return { type: "object", properties, required: Object.keys(obj) };
  }
  if (t === "array") {
    const arr = value as unknown[];
    if (arr.length === 0) return { type: "array", items: {} };
    // merge all element schemas to a single shape (very simple union)
    const items = arr.map(infer);
    const types = new Set(items.flatMap((i) => (Array.isArray(i.type) ? i.type : i.type ? [i.type] : [])));
    if (types.size === 1) return { type: "array", items: items[0] };
    return { type: "array", items: { type: [...types] as string[] } };
  }
  if (t === "string") {
    const fmt = format(value as string);
    return fmt ? { type: "string", format: fmt } : { type: "string" };
  }
  if (t === "number") return { type: Number.isInteger(value) ? "integer" : "number" };
  return { type: t };
}

const SAMPLE = `{
  "id": 42,
  "name": "Ada",
  "email": "ada@example.com",
  "active": true,
  "tags": ["admin", "editor"],
  "created": "2025-01-01T12:00:00Z",
  "profile": { "age": 30 }
}`;

export default function JsonSchemaGen() {
  const [text, setText] = useDraft("json-schema-gen", "input", SAMPLE);

  const output = useMemo(() => {
    try {
      const v = JSON.parse(text);
      const schema: Schema = { $schema: "http://json-schema.org/draft-07/schema#", ...infer(v) };
      return JSON.stringify(schema, null, 2);
    } catch (e) {
      return e instanceof Error ? `// ${e.message}` : "// error";
    }
  }, [text]);

  return (
    <ToolShell
      title="JSON Schema Generator"
      description="Infer a draft-07 JSON Schema from a sample document."
      actions={<Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}><Copy /> Copy</Button>}
    >
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Sample JSON</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Generated schema</Label>
          <Textarea value={output} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
