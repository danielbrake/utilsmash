import { useMemo } from "react";
import { parse, type DocumentNode, type ObjectTypeDefinitionNode, type FieldDefinitionNode, type TypeNode, Kind, type InterfaceTypeDefinitionNode, type UnionTypeDefinitionNode, type EnumTypeDefinitionNode, type ScalarTypeDefinitionNode } from "graphql";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDraft } from "@/lib/drafts";

const SAMPLE = `type Query {
  user(id: ID!): User
  users(role: Role): [User!]!
}

type User {
  id: ID!
  name: String!
  email: String
  role: Role!
  posts: [Post!]!
}

type Post {
  id: ID!
  title: String!
  body: String
  author: User!
}

enum Role { ADMIN EDITOR VIEWER }
`;

function renderType(t: TypeNode): string {
  if (t.kind === Kind.NON_NULL_TYPE) return renderType(t.type) + "!";
  if (t.kind === Kind.LIST_TYPE) return `[${renderType(t.type)}]`;
  return t.name.value;
}

function renderField(f: FieldDefinitionNode): { name: string; type: string; args: string } {
  const args = f.arguments && f.arguments.length
    ? `(${f.arguments.map((a) => `${a.name.value}: ${renderType(a.type)}`).join(", ")})`
    : "";
  return { name: f.name.value, type: renderType(f.type), args };
}

interface Block { kind: string; name: string; rows: { name: string; meta: string }[] }

function summarize(doc: DocumentNode): Block[] {
  const blocks: Block[] = [];
  for (const def of doc.definitions) {
    if (def.kind === Kind.OBJECT_TYPE_DEFINITION || def.kind === Kind.INTERFACE_TYPE_DEFINITION) {
      const d = def as ObjectTypeDefinitionNode | InterfaceTypeDefinitionNode;
      blocks.push({
        kind: def.kind === Kind.OBJECT_TYPE_DEFINITION ? "type" : "interface",
        name: d.name.value,
        rows: (d.fields ?? []).map((f) => {
          const r = renderField(f);
          return { name: r.name + r.args, meta: r.type };
        }),
      });
    } else if (def.kind === Kind.ENUM_TYPE_DEFINITION) {
      const d = def as EnumTypeDefinitionNode;
      blocks.push({
        kind: "enum",
        name: d.name.value,
        rows: (d.values ?? []).map((v) => ({ name: v.name.value, meta: "" })),
      });
    } else if (def.kind === Kind.UNION_TYPE_DEFINITION) {
      const d = def as UnionTypeDefinitionNode;
      blocks.push({
        kind: "union",
        name: d.name.value,
        rows: (d.types ?? []).map((t) => ({ name: t.name.value, meta: "" })),
      });
    } else if (def.kind === Kind.SCALAR_TYPE_DEFINITION) {
      const d = def as ScalarTypeDefinitionNode;
      blocks.push({ kind: "scalar", name: d.name.value, rows: [] });
    }
  }
  return blocks;
}

const COLORS: Record<string, string> = {
  type: "bg-sky-500/15 text-sky-300",
  interface: "bg-violet-500/15 text-violet-300",
  enum: "bg-amber-500/15 text-amber-300",
  union: "bg-emerald-500/15 text-emerald-300",
  scalar: "bg-muted text-muted-foreground",
};

export default function GraphQlSchema() {
  const [sdl, setSdl] = useDraft("graphql-schema", "sdl", SAMPLE);

  const result = useMemo(() => {
    try { return { ok: true as const, blocks: summarize(parse(sdl)) }; }
    catch (e) { return { ok: false as const, error: e instanceof Error ? e.message : "Parse error" }; }
  }, [sdl]);

  return (
    <ToolShell title="GraphQL Schema Visualizer" description="Browse types, interfaces, enums, unions, scalars in an SDL document.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Label>SDL</Label>
          <Textarea value={sdl} onChange={(e) => setSdl(e.target.value)} className="mt-1 min-h-[520px]" />
        </div>
        <div>
          <Label>{result.ok ? `${result.blocks.length} definitions` : "Error"}</Label>
          {!result.ok && <div className="mt-1 text-sm text-destructive">{result.error}</div>}
          <div className="mt-1 space-y-3">
            {result.ok && result.blocks.map((b, i) => (
              <div key={i} className="rounded-md border bg-card">
                <div className="flex items-center gap-2 border-b px-3 py-2">
                  <span className={`rounded px-2 py-0.5 text-[10px] uppercase ${COLORS[b.kind] ?? ""}`}>{b.kind}</span>
                  <span className="font-mono-editor text-sm">{b.name}</span>
                </div>
                {b.rows.length > 0 && (
                  <ul className="divide-y text-xs">
                    {b.rows.map((r, j) => (
                      <li key={j} className="flex items-center gap-3 px-3 py-1.5 font-mono-editor">
                        <span className="flex-1">{r.name}</span>
                        <span className="text-sky-300">{r.meta}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
