import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDraft } from "@/lib/drafts";

const SAMPLE = `{
  "openapi": "3.0.0",
  "paths": {
    "/users": {
      "get": {
        "responses": {
          "200": {
            "description": "OK",
            "content": { "application/json": { "schema": {
              "type": "array",
              "items": { "type": "object", "properties": {
                "id": { "type": "integer" },
                "name": { "type": "string", "example": "Ada Lovelace" },
                "active": { "type": "boolean" }
              }}
            }}}
          }
        }
      }
    }
  }
}`;

type Schema = { type?: string; example?: unknown; enum?: unknown[]; properties?: Record<string, Schema>; items?: Schema };

function mock(schema?: Schema): unknown {
  if (!schema) return { ok: true };
  if (schema.example !== undefined) return schema.example;
  if (schema.enum?.length) return schema.enum[0];
  if (schema.type === "array") return [mock(schema.items)];
  if (schema.type === "object" || schema.properties) return Object.fromEntries(Object.entries(schema.properties ?? {}).map(([k, v]) => [k, mock(v)]));
  if (schema.type === "integer" || schema.type === "number") return schema.type === "integer" ? 42 : 42.5;
  if (schema.type === "boolean") return true;
  if (schema.type === "string") return "string";
  return null;
}

export default function OpenApiMock() {
  const [text, setText] = useDraft("openapi-mock", "spec", SAMPLE);
  const output = useMemo(() => {
    try {
      const spec = JSON.parse(text) as { paths?: Record<string, Record<string, { responses?: Record<string, { content?: Record<string, { schema?: Schema }> }> }>> };
      const rows = Object.entries(spec.paths ?? {}).flatMap(([path, ops]) =>
        Object.entries(ops).map(([method, op]) => {
          const code = Object.keys(op.responses ?? {}).find((c) => c.startsWith("2")) ?? Object.keys(op.responses ?? {})[0] ?? "200";
          const schema = op.responses?.[code]?.content?.["application/json"]?.schema;
          return { method: method.toUpperCase(), path, status: Number(code), body: mock(schema) };
        })
      );
      return JSON.stringify(rows, null, 2);
    } catch (e) {
      return e instanceof Error ? e.message : "Invalid OpenAPI JSON";
    }
  }, [text]);

  return (
    <ToolShell
      title="OpenAPI Mock Generator"
      description="Generate simple endpoint fixtures from OpenAPI response schemas."
      about={
        <>
          Picks the first 2xx response per operation. Uses <code>example</code> when present, falls back to type-based
          stubs otherwise (<code>42</code>, <code>"string"</code>, <code>true</code>). Doesn&apos;t resolve <code>$ref</code> —
          inline your schemas first or use a tool like <code>swagger-cli bundle</code>.
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div><Label>OpenAPI JSON</Label><Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[520px] font-mono-editor" /></div>
        <div><Label>Mock fixtures</Label><Textarea value={output} readOnly className="mt-1 min-h-[520px] font-mono-editor" /></div>
      </div>
    </ToolShell>
  );
}
