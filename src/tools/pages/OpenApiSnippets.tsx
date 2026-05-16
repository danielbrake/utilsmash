import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy } from "lucide-react";

interface SpecOp {
  method: string;
  path: string;
  summary?: string;
}

interface ParsedSpec {
  baseUrl: string;
  operations: SpecOp[];
}

const SAMPLE = `{
  "openapi": "3.0.0",
  "info": { "title": "Sample", "version": "1.0" },
  "servers": [{ "url": "https://api.example.com/v1" }],
  "paths": {
    "/users": {
      "get": { "summary": "List users" },
      "post": { "summary": "Create user" }
    },
    "/users/{id}": {
      "get": { "summary": "Get user" },
      "delete": { "summary": "Delete user" }
    }
  }
}`;

function parseSpec(text: string): ParsedSpec {
  const spec = JSON.parse(text) as { servers?: { url?: string }[]; paths?: Record<string, Record<string, { summary?: string }>> };
  const baseUrl = spec.servers?.[0]?.url ?? "https://example.com";
  const operations: SpecOp[] = [];
  for (const [path, ops] of Object.entries(spec.paths ?? {})) {
    for (const [method, def] of Object.entries(ops)) {
      operations.push({ method: method.toUpperCase(), path, summary: def.summary });
    }
  }
  return { baseUrl, operations };
}

function fillPath(p: string): string {
  return p.replace(/\{([^}]+)\}/g, (_, name) => `\${${name}}`);
}

function snippetsFor(op: SpecOp, baseUrl: string): { lang: string; code: string }[] {
  const url = baseUrl.replace(/\/$/, "") + fillPath(op.path);
  return [
    { lang: "fetch", code: `fetch(\`${url}\`, { method: "${op.method}" }).then(r => r.json())` },
    { lang: "curl", code: `curl -X ${op.method} "${url.replace(/`/g, "")}"` },
    { lang: "httpie", code: `http ${op.method} "${url.replace(/`/g, "")}"` },
    { lang: "axios", code: `axios({ method: "${op.method.toLowerCase()}", url: \`${url}\` })` },
  ];
}

export default function OpenApiSnippets() {
  const [text, setText] = useDraft("openapi-snippets", "spec", SAMPLE);
  const [overrideBase, setOverrideBase] = useState("");
  const [lang, setLang] = useState<"fetch" | "curl" | "httpie" | "axios">("fetch");

  const parsed = useMemo(() => {
    try { return { ok: true as const, spec: parseSpec(text) }; }
    catch (e) { return { ok: false as const, error: e instanceof Error ? e.message : "Invalid spec" }; }
  }, [text]);

  const allSnippets = useMemo(() => {
    if (!parsed.ok) return "";
    const base = overrideBase || parsed.spec.baseUrl;
    return parsed.spec.operations.map((op) => {
      const code = snippetsFor(op, base).find((s) => s.lang === lang)?.code ?? "";
      return `// ${op.method} ${op.path}${op.summary ? `  — ${op.summary}` : ""}\n${code}\n`;
    }).join("\n");
  }, [parsed, overrideBase, lang]);

  return (
    <ToolShell
      title="OpenAPI → Client Snippets"
      description="Bulk-generate fetch/curl/httpie/axios snippets for every endpoint in a spec."
      actions={<Button size="sm" variant="outline" onClick={() => copyToClipboard(allSnippets)}><Copy /> Copy all</Button>}
    >
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div>
          <Label>Snippet language</Label>
          <select value={lang} onChange={(e) => setLang(e.target.value as typeof lang)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
            <option>fetch</option><option>curl</option><option>httpie</option><option>axios</option>
          </select>
        </div>
        <div className="flex-1 min-w-[260px]">
          <Label>Override base URL (optional)</Label>
          <Input value={overrideBase} onChange={(e) => setOverrideBase(e.target.value)} className="mt-1 font-mono-editor" placeholder={parsed.ok ? parsed.spec.baseUrl : ""} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>OpenAPI JSON</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[420px]" />
        </div>
        <div>
          <Label>Snippets ({parsed.ok ? parsed.spec.operations.length : 0} operations)</Label>
          {!parsed.ok && <div className="text-sm text-destructive">{parsed.error}</div>}
          <Textarea value={allSnippets} readOnly className="mt-1 min-h-[420px]" />
        </div>
      </div>
    </ToolShell>
  );
}
