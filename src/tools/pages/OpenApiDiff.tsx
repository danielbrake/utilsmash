import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDraft } from "@/lib/drafts";

interface OpKey { method: string; path: string }

function ops(spec: unknown): Map<string, { summary?: string }> {
  const out = new Map<string, { summary?: string }>();
  const s = spec as { paths?: Record<string, Record<string, { summary?: string }>> };
  for (const [path, pathItem] of Object.entries(s.paths ?? {})) {
    for (const [method, def] of Object.entries(pathItem)) {
      out.set(`${method.toUpperCase()} ${path}`, { summary: def.summary });
    }
  }
  return out;
}

const A = `{
  "openapi": "3.0.0",
  "info": { "title": "API", "version": "1.0" },
  "paths": {
    "/users": { "get": { "summary": "List users" }, "post": { "summary": "Create user" } },
    "/users/{id}": { "get": { "summary": "Get user" } }
  }
}`;
const B = `{
  "openapi": "3.0.0",
  "info": { "title": "API", "version": "1.1" },
  "paths": {
    "/users": { "get": { "summary": "List users (paginated)" } },
    "/users/{id}": { "get": { "summary": "Get user" }, "delete": { "summary": "Delete user" } },
    "/teams": { "get": { "summary": "List teams" } }
  }
}`;

export default function OpenApiDiff() {
  const [a, setA] = useDraft("openapi-diff", "a", A);
  const [b, setB] = useDraft("openapi-diff", "b", B);

  const diff = useMemo(() => {
    try {
      const left = ops(JSON.parse(a));
      const right = ops(JSON.parse(b));
      const added: string[] = [];
      const removed: string[] = [];
      const changed: { key: string; from: string; to: string }[] = [];
      for (const k of right.keys()) if (!left.has(k)) added.push(k);
      for (const k of left.keys()) if (!right.has(k)) removed.push(k);
      for (const k of left.keys()) {
        if (!right.has(k)) continue;
        const ls = left.get(k)?.summary ?? "";
        const rs = right.get(k)?.summary ?? "";
        if (ls !== rs) changed.push({ key: k, from: ls, to: rs });
      }
      return { added, removed, changed, error: null as string | null };
    } catch (e) {
      return { added: [], removed: [], changed: [], error: e instanceof Error ? e.message : "Parse error" };
    }
  }, [a, b]);

  const section = (title: string, items: string[], cls: string) => (
    items.length > 0 ? (
      <div className="rounded-md border bg-card">
        <div className={`border-b px-3 py-2 text-sm font-semibold ${cls}`}>{title} ({items.length})</div>
        <ul className="divide-y">
          {items.map((it) => <li key={it} className="px-3 py-1.5 font-mono-editor text-xs">{it}</li>)}
        </ul>
      </div>
    ) : null
  );

  return (
    <ToolShell title="OpenAPI Diff" description="Compare two OpenAPI/Swagger specs — added, removed, and changed operations.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div><Label>Spec A (before)</Label><Textarea value={a} onChange={(e) => setA(e.target.value)} className="mt-1 min-h-[260px]" /></div>
        <div><Label>Spec B (after)</Label><Textarea value={b} onChange={(e) => setB(e.target.value)} className="mt-1 min-h-[260px]" /></div>
      </div>
      {diff.error && <div className="mt-3 text-sm text-destructive">{diff.error}</div>}
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
        {section("Added", diff.added, "text-emerald-300")}
        {section("Removed", diff.removed, "text-red-300")}
        {diff.changed.length > 0 && (
          <div className="rounded-md border bg-card lg:col-span-3">
            <div className="border-b px-3 py-2 text-sm font-semibold text-amber-300">Summary changed ({diff.changed.length})</div>
            <ul className="divide-y">
              {diff.changed.map((c) => (
                <li key={c.key} className="px-3 py-1.5 font-mono-editor text-xs">
                  <div>{c.key}</div>
                  <div className="ml-4 text-muted-foreground">{c.from || "(empty)"} → {c.to || "(empty)"}</div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
