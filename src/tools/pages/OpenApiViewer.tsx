import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDraft } from "@/lib/drafts";

const SAMPLE = `{
  "openapi": "3.0.0",
  "info": { "title": "Sample API", "version": "1.0.0" },
  "paths": {
    "/users": {
      "get": { "summary": "List users", "responses": { "200": { "description": "OK" } } },
      "post": { "summary": "Create user", "responses": { "201": { "description": "Created" } } }
    },
    "/users/{id}": {
      "get": { "summary": "Get a user", "responses": { "200": { "description": "OK" }, "404": { "description": "Not found" } } },
      "delete": { "summary": "Delete a user", "responses": { "204": { "description": "No content" } } }
    }
  }
}`;

const COLORS: Record<string, string> = {
  get: "bg-emerald-500/15 text-emerald-300",
  post: "bg-sky-500/15 text-sky-300",
  put: "bg-amber-500/15 text-amber-300",
  patch: "bg-violet-500/15 text-violet-300",
  delete: "bg-red-500/15 text-red-300",
};

export default function OpenApiViewer() {
  const [text, setText] = useDraft("openapi", "spec", SAMPLE);

  const spec = useMemo(() => {
    try {
      return { ok: true as const, value: JSON.parse(text) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Invalid JSON" };
    }
  }, [text]);

  return (
    <ToolShell title="OpenAPI Viewer" description="Paste an OpenAPI / Swagger JSON spec to browse endpoints.">
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-2">
          <Label>Spec (JSON)</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
          {!spec.ok && <div className="text-sm text-destructive">{spec.error}</div>}
        </div>
        <div className="flex flex-col gap-2">
          <Label>Endpoints</Label>
          <div className="flex-1 space-y-3 overflow-auto rounded-md border bg-card p-3">
            {spec.ok && (() => {
              const v = spec.value as { info?: { title?: string; version?: string }; paths?: Record<string, Record<string, { summary?: string; responses?: Record<string, { description?: string }> }>> };
              const info = v.info;
              const paths = v.paths ?? {};
              return (
                <>
                  {info && (
                    <div className="border-b pb-2">
                      <div className="text-sm font-semibold">{info.title}</div>
                      <div className="text-xs text-muted-foreground">v{info.version}</div>
                    </div>
                  )}
                  {Object.entries(paths).map(([path, ops]) => (
                    <div key={path} className="rounded border p-2">
                      <div className="font-mono-editor text-sm">{path}</div>
                      <div className="mt-2 space-y-1">
                        {Object.entries(ops).map(([m, def]) => (
                          <div key={m} className="flex items-start gap-2 text-sm">
                            <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${COLORS[m.toLowerCase()] ?? "bg-muted"}`}>
                              {m}
                            </span>
                            <span className="flex-1">{def.summary ?? <em className="text-muted-foreground">no summary</em>}</span>
                            <span className="text-xs text-muted-foreground">
                              {Object.keys(def.responses ?? {}).join(", ")}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              );
            })()}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
