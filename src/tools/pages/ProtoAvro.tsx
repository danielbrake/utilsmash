import { useMemo, useState } from "react";
import protobuf from "protobufjs";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useDraft } from "@/lib/drafts";

const PROTO = `syntax = "proto3";

package utilsmash;

message User {
  int64 id = 1;
  string name = 2;
  repeated string roles = 3;
  Profile profile = 4;
}

message Profile {
  string email = 1;
  int32 age = 2;
}`;

const AVRO = `{
  "type": "record",
  "name": "User",
  "namespace": "utilsmash",
  "fields": [
    { "name": "id", "type": "long" },
    { "name": "name", "type": "string" },
    { "name": "roles", "type": { "type": "array", "items": "string" } },
    { "name": "profile", "type": {
      "type": "record",
      "name": "Profile",
      "fields": [
        { "name": "email", "type": "string" },
        { "name": "age", "type": "int" }
      ]
    }}
  ]
}`;

type Mode = "proto" | "avro";

interface FieldRow { name: string; type: string; rule: string }
interface Section { kind: string; name: string; fields: FieldRow[] }

function renderProto(source: string): Section[] {
  const parsed = protobuf.parse(source, { keepCase: true });
  const root = parsed.root;
  const out: Section[] = [];
  const visit = (ns: protobuf.NamespaceBase) => {
    for (const nested of ns.nestedArray) {
      if (nested instanceof protobuf.Type) {
        out.push({
          kind: "message",
          name: nested.fullName.replace(/^\./, ""),
          fields: nested.fieldsArray.map((f) => ({
            name: f.name,
            type: f.type,
            rule: f.repeated ? "repeated" : f.required ? "required" : f.optional ? "optional" : "singular",
          })),
        });
      } else if (nested instanceof protobuf.Enum) {
        out.push({
          kind: "enum",
          name: nested.fullName.replace(/^\./, ""),
          fields: Object.entries(nested.values).map(([k, v]) => ({ name: k, type: String(v), rule: "" })),
        });
      } else if (nested instanceof protobuf.Namespace) {
        visit(nested);
      }
    }
  };
  visit(root);
  return out;
}

interface AvroField { name?: string; type?: unknown }
interface AvroSchema { type?: string; name?: string; fields?: AvroField[]; items?: unknown }

function renderAvro(value: unknown, out: Section[] = []): Section[] {
  if (value === null || typeof value !== "object") return out;
  if (Array.isArray(value)) { for (const item of value) renderAvro(item, out); return out; }
  const schema = value as AvroSchema;
  if (schema.type === "record" && Array.isArray(schema.fields)) {
    out.push({
      kind: "record",
      name: schema.name ?? "(anon)",
      fields: schema.fields.map((f) => ({
        name: f.name ?? "?",
        type: typeof f.type === "string" ? f.type : JSON.stringify(f.type),
        rule: "",
      })),
    });
    for (const f of schema.fields) renderAvro(f.type, out);
  } else if ((schema.type === "array" || schema.type === "map") && schema.items) {
    renderAvro(schema.items, out);
  }
  return out;
}

export default function ProtoAvro() {
  const [mode, setMode] = useState<Mode>("proto");
  const [text, setText] = useDraft("proto-avro", "input", PROTO);

  const result = useMemo(() => {
    try {
      if (mode === "proto") return { sections: renderProto(text), error: null as string | null };
      const parsed = JSON.parse(text);
      return { sections: renderAvro(parsed), error: null };
    } catch (e) {
      return { sections: [] as Section[], error: e instanceof Error ? e.message : "Parse error" };
    }
  }, [mode, text]);

  return (
    <ToolShell
      title="Protobuf / Avro Schema Viewer"
      description="Inspect Protocol Buffers .proto or Avro JSON schemas — types, fields, repetition."
      about={
        <>
          Read-only inspection. For Proto: shows messages, enums, and field types but not <code>option</code> blocks or
          custom annotations. For Avro: handles records and arrays/maps; union types render as JSON. Doesn&apos;t
          encode or decode payloads — use <code>protobufjs</code> or <code>avsc</code> for that.
        </>
      }
    >
      <div className="mb-3 flex gap-2">
        <Button size="sm" variant={mode === "proto" ? "default" : "outline"} onClick={() => { setMode("proto"); setText(PROTO); }}>Protobuf</Button>
        <Button size="sm" variant={mode === "avro" ? "default" : "outline"} onClick={() => { setMode("avro"); setText(AVRO); }}>Avro</Button>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>Schema</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[460px]" />
        </div>
        <div>
          <Label>Types</Label>
          {result.error && <div className="mt-1 text-sm text-destructive">{result.error}</div>}
          <div className="mt-1 space-y-3">
            {result.sections.map((s, i) => (
              <div key={i} className="rounded-md border bg-card">
                <div className="border-b px-3 py-2 text-sm">
                  <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] uppercase text-primary">{s.kind}</span>
                  <span className="ml-2 font-mono-editor">{s.name}</span>
                </div>
                <ul className="divide-y text-xs">
                  {s.fields.map((f, j) => (
                    <li key={j} className="flex items-center gap-3 px-3 py-1.5 font-mono-editor">
                      {f.rule && <span className="w-20 shrink-0 text-muted-foreground">{f.rule}</span>}
                      <span className="text-sky-300">{f.type}</span>
                      <span className="flex-1">{f.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
