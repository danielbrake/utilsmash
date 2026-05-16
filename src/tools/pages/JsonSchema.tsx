import { useMemo } from "react";
import Ajv from "ajv";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDraft } from "@/lib/drafts";
import { HistoryDropdown } from "@/components/HistoryDropdown";

const SCHEMA = `{
  "type": "object",
  "required": ["name", "age"],
  "properties": {
    "name": { "type": "string", "minLength": 1 },
    "age": { "type": "integer", "minimum": 0 },
    "email": { "type": "string", "format": "email" }
  }
}`;

const DATA = `{
  "name": "Alice",
  "age": -3,
  "email": "not-an-email"
}`;

export default function JsonSchema() {
  const [schema, setSchema] = useDraft("json-schema", "schema", SCHEMA);
  const [data, setData] = useDraft("json-schema", "data", DATA);

  const result = useMemo(() => {
    try {
      const s = JSON.parse(schema);
      const d = JSON.parse(data);
      const ajv = new Ajv({ allErrors: true, strict: false });
      const validate = ajv.compile(s);
      const ok = validate(d);
      return { ok, errors: validate.errors ?? [] };
    } catch (e) {
      return { ok: false, errors: [{ message: e instanceof Error ? e.message : "parse error", instancePath: "" }] as { message?: string; instancePath?: string }[] };
    }
  }, [schema, data]);

  return (
    <ToolShell
      title="JSON Schema Validator"
      description="Validate data against a JSON Schema (Ajv)."
      about={
        <>
          Uses Ajv with <code>strict: false</code> and <code>allErrors: true</code>. Format keywords like
          {" "}<code>email</code> and <code>date</code> are recognized but not validated by default —
          add <code>ajv-formats</code> if you need format checking. <code>$ref</code> across schemas isn&apos;t
          wired up; everything resolves within the schema you paste.
        </>
      }
      actions={<HistoryDropdown slug="json-schema" field="schema" current={schema} onPick={(v) => setSchema(v)} label="Saved schemas" />}
    >
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Schema</Label>
          <Textarea value={schema} onChange={(e) => setSchema(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Data</Label>
          <Textarea value={data} onChange={(e) => setData(e.target.value)} className="flex-1 resize-none" />
        </div>
      </div>
      <div className="mt-4">
        <Label>Result</Label>
        <div className="mt-1 rounded-md border bg-card p-3 text-sm">
          {result.ok ? (
            <div className="text-emerald-400">✓ Valid</div>
          ) : (
            <ul className="space-y-1">
              {result.errors.map((err, i) => (
                <li key={i} className="text-destructive">
                  <span className="font-mono-editor text-xs">{err.instancePath || "(root)"}</span> — {err.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
