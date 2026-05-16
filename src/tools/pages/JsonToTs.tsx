import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy } from "lucide-react";

const SAMPLE = `{
  "id": 42,
  "name": "Ada",
  "active": true,
  "tags": ["admin", "editor"],
  "profile": { "age": 30, "email": "ada@example.com" },
  "posts": [{ "id": 1, "title": "Hi" }]
}`;

type Mode = "ts" | "zod";

function tsKey(k: string): string {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
}
function zodKey(k: string): string {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
}

interface NamedType { name: string; body: string }

function pascal(s: string): string {
  return s.replace(/(^|[_-\s])([a-z])/g, (_, __, c: string) => c.toUpperCase()).replace(/[^A-Za-z0-9]/g, "");
}

function inferTs(value: unknown, name: string, types: NamedType[]): string {
  if (value === null) return "null";
  if (Array.isArray(value)) {
    if (value.length === 0) return "unknown[]";
    const itemNames = value.map((v, i) => inferTs(v, name + "Item" + (value.length > 1 ? i : ""), types));
    const uniq = [...new Set(itemNames)];
    return (uniq.length === 1 ? uniq[0] : `(${uniq.join(" | ")})`) + "[]";
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const lines = Object.entries(obj).map(([k, v]) => `  ${tsKey(k)}: ${inferTs(v, pascal(k), types)};`);
    const body = `{\n${lines.join("\n")}\n}`;
    const interfaceName = pascal(name) || "Root";
    types.push({ name: interfaceName, body });
    return interfaceName;
  }
  return typeof value;
}

function inferZod(value: unknown): string {
  if (value === null) return "z.null()";
  if (Array.isArray(value)) {
    if (value.length === 0) return "z.array(z.unknown())";
    return `z.array(${inferZod(value[0])})`;
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const lines = Object.entries(obj).map(([k, v]) => `  ${zodKey(k)}: ${inferZod(v)},`);
    return `z.object({\n${lines.join("\n")}\n})`;
  }
  if (typeof value === "string") return "z.string()";
  if (typeof value === "number") return Number.isInteger(value) ? "z.number().int()" : "z.number()";
  if (typeof value === "boolean") return "z.boolean()";
  return "z.unknown()";
}

export default function JsonToTs() {
  const [text, setText] = useDraft("json-to-ts", "input", SAMPLE);
  const [rootName, setRootName] = useState("Root");
  const [mode, setMode] = useState<Mode>("ts");

  const output = useMemo(() => {
    try {
      const obj = JSON.parse(text);
      if (mode === "ts") {
        const types: NamedType[] = [];
        inferTs(obj, rootName, types);
        const seen = new Map<string, string>();
        for (const t of types) seen.set(t.name, t.body);
        return [...seen.entries()].map(([n, b]) => `export interface ${n} ${b}`).join("\n\n");
      }
      return `import { z } from "zod";\n\nexport const ${rootName} = ${inferZod(obj)};\nexport type ${rootName} = z.infer<typeof ${rootName}>;`;
    } catch (e) {
      return e instanceof Error ? `// ${e.message}` : "// error";
    }
  }, [text, rootName, mode]);

  return (
    <ToolShell
      title="JSON → TypeScript / Zod"
      description="Infer TypeScript interfaces or a Zod schema from a sample JSON value."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}><Copy /> Copy</Button>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div>
          <Label>Root name</Label>
          <Input value={rootName} onChange={(e) => setRootName(e.target.value.replace(/[^A-Za-z0-9_]/g, ""))} className="mt-1 w-48" />
        </div>
        <div>
          <Label>Mode</Label>
          <select value={mode} onChange={(e) => setMode(e.target.value as Mode)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
            <option value="ts">TypeScript interfaces</option>
            <option value="zod">Zod schema</option>
          </select>
        </div>
      </div>
      <div className="grid h-[calc(100vh-14rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>JSON</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>{mode === "ts" ? "TypeScript" : "Zod"}</Label>
          <Textarea value={output} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
