import { useEffect, useMemo, useRef, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Plus, Trash2, Copy, GitCompare, Wand2, Save, Send, X } from "lucide-react";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { sendHandoff, consumeHandoff } from "@/lib/handoff";
import { apiStore } from "@/lib/apiStore";
import { executeRequest } from "@/lib/apiExec";
import { importCurl } from "@/lib/apiImport";
import type {
  Assertion, AssertionResult, Auth, Body, Environment, FormItem, Header, Param, RequestSpec, RunResult, SavedRequest,
} from "@/lib/apiTypes";
import { emptySpec, newId } from "@/lib/apiTypes";

const SLUG = "api-workbench";
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];

interface RequestHandoff {
  request?: SavedRequest;
  spec?: RequestSpec;
  collectionId?: string;
  folderPath?: number[];
}

function defaultSpec(): RequestSpec {
  const s = emptySpec();
  s.url = "https://httpbin.org/get";
  return s;
}

// ─── KV table (params, headers, form fields) ───────────────────────────────
interface KvRow { id: string; key: string; value: string; enabled: boolean }
interface KvTableProps {
  rows: KvRow[];
  onChange: (rows: KvRow[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
}
function KvTable({ rows, onChange, keyPlaceholder = "key", valuePlaceholder = "value" }: KvTableProps) {
  const update = (id: string, patch: Partial<KvRow>) =>
    onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const remove = (id: string) => onChange(rows.filter((r) => r.id !== id));
  const add = () => onChange([...rows, { id: newId(), key: "", value: "", enabled: true }]);
  return (
    <div className="space-y-1">
      {rows.length === 0 && (
        <div className="rounded border border-dashed p-3 text-center text-xs text-muted-foreground">
          No entries — add one below.
        </div>
      )}
      {rows.map((r) => (
        <div key={r.id} className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={r.enabled}
            onChange={(e) => update(r.id, { enabled: e.target.checked })}
            className="h-3.5 w-3.5"
            title="Enabled"
          />
          <Input
            value={r.key}
            onChange={(e) => update(r.id, { key: e.target.value })}
            placeholder={keyPlaceholder}
            className="h-8 flex-1 font-mono-editor text-xs"
          />
          <Input
            value={r.value}
            onChange={(e) => update(r.id, { value: e.target.value })}
            placeholder={valuePlaceholder}
            className="h-8 flex-[2] font-mono-editor text-xs"
          />
          <button
            onClick={() => remove(r.id)}
            className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            title="Remove"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <Button size="sm" variant="outline" onClick={add} className="mt-1">
        <Plus /> Add
      </Button>
    </div>
  );
}

// ─── Auth editor ───────────────────────────────────────────────────────────
function AuthEditor({ auth, onChange }: { auth: Auth; onChange: (a: Auth) => void }) {
  return (
    <div className="space-y-3">
      <div>
        <Label>Auth type</Label>
        <select
          value={auth.kind}
          onChange={(e) => {
            const k = e.target.value as Auth["kind"];
            if (k === "none") onChange({ kind: "none" });
            else if (k === "bearer") onChange({ kind: "bearer", token: "" });
            else if (k === "basic") onChange({ kind: "basic", username: "", password: "" });
            else if (k === "apikey") onChange({ kind: "apikey", key: "", value: "", in: "header" });
          }}
          className="mt-1 h-9 w-44 rounded-md border bg-background px-2 text-sm"
        >
          <option value="none">None</option>
          <option value="bearer">Bearer token</option>
          <option value="basic">Basic</option>
          <option value="apikey">API key</option>
        </select>
      </div>
      {auth.kind === "bearer" && (
        <div>
          <Label>Token</Label>
          <Input
            value={auth.token}
            onChange={(e) => onChange({ kind: "bearer", token: e.target.value })}
            placeholder="{{token}} or literal value"
            className="mt-1 font-mono-editor"
          />
        </div>
      )}
      {auth.kind === "basic" && (
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>Username</Label>
            <Input value={auth.username} onChange={(e) => onChange({ ...auth, username: e.target.value })} className="mt-1 font-mono-editor" />
          </div>
          <div>
            <Label>Password</Label>
            <Input type="password" value={auth.password} onChange={(e) => onChange({ ...auth, password: e.target.value })} className="mt-1 font-mono-editor" />
          </div>
        </div>
      )}
      {auth.kind === "apikey" && (
        <div className="grid grid-cols-[1fr_2fr_auto] gap-2">
          <div>
            <Label>Key</Label>
            <Input value={auth.key} onChange={(e) => onChange({ ...auth, key: e.target.value })} className="mt-1 font-mono-editor" placeholder="X-API-Key" />
          </div>
          <div>
            <Label>Value</Label>
            <Input value={auth.value} onChange={(e) => onChange({ ...auth, value: e.target.value })} className="mt-1 font-mono-editor" />
          </div>
          <div>
            <Label>Add to</Label>
            <select value={auth.in} onChange={(e) => onChange({ ...auth, in: e.target.value as "header" | "query" })} className="mt-1 h-9 w-28 rounded-md border bg-background px-2 text-sm">
              <option value="header">Header</option>
              <option value="query">Query</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Body editor ───────────────────────────────────────────────────────────
function BodyEditor({ body, onChange }: { body: Body; onChange: (b: Body) => void }) {
  const setMode = (mode: Body["mode"]) => {
    if (mode === "none") onChange({ mode: "none" });
    else if (mode === "json") onChange({ mode: "json", raw: body.mode === "json" ? body.raw : (body.mode === "raw" ? body.raw : "") });
    else if (mode === "raw") onChange({ mode: "raw", raw: body.mode === "raw" ? body.raw : (body.mode === "json" ? body.raw : ""), contentType: body.mode === "raw" ? body.contentType : "text/plain" });
    else if (mode === "form-urlencoded") onChange({ mode: "form-urlencoded", items: body.mode === "form-urlencoded" ? body.items : [] });
    else if (mode === "form-data") onChange({ mode: "form-data", items: body.mode === "form-data" ? body.items : [] });
    else if (mode === "graphql") onChange({ mode: "graphql", query: body.mode === "graphql" ? body.query : "query { __typename }", variables: body.mode === "graphql" ? body.variables : "{}" });
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {(["none", "json", "raw", "form-urlencoded", "form-data", "graphql"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={"rounded-md border px-2 py-1 text-xs " + (body.mode === m ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent")}
          >
            {m}
          </button>
        ))}
      </div>
      {body.mode === "none" && <div className="text-xs text-muted-foreground">No body will be sent.</div>}
      {body.mode === "json" && (
        <Textarea
          value={body.raw}
          onChange={(e) => onChange({ mode: "json", raw: e.target.value })}
          className="min-h-[180px]"
          placeholder={'{\n  "key": "value"\n}'}
        />
      )}
      {body.mode === "raw" && (
        <div className="space-y-2">
          <Input
            value={body.contentType}
            onChange={(e) => onChange({ ...body, contentType: e.target.value })}
            placeholder="Content-Type (e.g. text/plain)"
            className="h-8 font-mono-editor text-xs"
          />
          <Textarea value={body.raw} onChange={(e) => onChange({ ...body, raw: e.target.value })} className="min-h-[180px]" />
        </div>
      )}
      {(body.mode === "form-urlencoded" || body.mode === "form-data") && (
        <KvTable
          rows={body.items as FormItem[]}
          onChange={(rows) => onChange({ ...body, items: rows as FormItem[] })}
        />
      )}
      {body.mode === "graphql" && (
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          <div>
            <Label>Query</Label>
            <Textarea value={body.query} onChange={(e) => onChange({ ...body, query: e.target.value })} className="mt-1 min-h-[220px]" />
          </div>
          <div>
            <Label>Variables (JSON)</Label>
            <Textarea value={body.variables} onChange={(e) => onChange({ ...body, variables: e.target.value })} className="mt-1 min-h-[220px]" />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Assertions editor ─────────────────────────────────────────────────────
const ASSERTION_KINDS = [
  "status-eq", "status-in-range", "header-exists", "header-eq",
  "jsonpath-exists", "jsonpath-eq", "response-time-lt", "body-contains",
] as const;
type AssertionKind = (typeof ASSERTION_KINDS)[number];

function emptyAssertion(kind: AssertionKind): Assertion {
  switch (kind) {
    case "status-eq": return { id: newId(), kind, value: 200 };
    case "status-in-range": return { id: newId(), kind, min: 200, max: 299 };
    case "header-exists": return { id: newId(), kind, name: "content-type" };
    case "header-eq": return { id: newId(), kind, name: "content-type", value: "application/json" };
    case "jsonpath-exists": return { id: newId(), kind, path: "$.id" };
    case "jsonpath-eq": return { id: newId(), kind, path: "$.ok", value: "true" };
    case "response-time-lt": return { id: newId(), kind, ms: 1000 };
    case "body-contains": return { id: newId(), kind, substring: "" };
  }
}

function AssertionsEditor({ assertions, onChange }: { assertions: Assertion[]; onChange: (a: Assertion[]) => void }) {
  const update = (id: string, patch: Partial<Assertion>) =>
    onChange(assertions.map((a) => (a.id === id ? ({ ...a, ...patch } as Assertion) : a)));
  const remove = (id: string) => onChange(assertions.filter((a) => a.id !== id));
  const add = (k: AssertionKind) => onChange([...assertions, emptyAssertion(k)]);
  return (
    <div className="space-y-2">
      {assertions.length === 0 && (
        <div className="rounded border border-dashed p-3 text-center text-xs text-muted-foreground">
          No assertions yet. Add one below to evaluate after each run.
        </div>
      )}
      {assertions.map((a) => (
        <div key={a.id} className="flex items-center gap-1 rounded-md border p-2">
          <span className="w-32 shrink-0 text-xs text-muted-foreground">{a.kind}</span>
          {a.kind === "status-eq" && (
            <Input type="number" value={a.value} onChange={(e) => update(a.id, { value: Number(e.target.value) })} className="h-8 w-28 font-mono-editor text-xs" />
          )}
          {a.kind === "status-in-range" && (
            <>
              <Input type="number" value={a.min} onChange={(e) => update(a.id, { min: Number(e.target.value) })} className="h-8 w-24 font-mono-editor text-xs" />
              <Input type="number" value={a.max} onChange={(e) => update(a.id, { max: Number(e.target.value) })} className="h-8 w-24 font-mono-editor text-xs" />
            </>
          )}
          {(a.kind === "header-exists" || a.kind === "header-eq") && (
            <Input value={a.name} onChange={(e) => update(a.id, { name: e.target.value })} placeholder="header" className="h-8 flex-1 font-mono-editor text-xs" />
          )}
          {a.kind === "header-eq" && (
            <Input value={a.value} onChange={(e) => update(a.id, { value: e.target.value })} placeholder="value" className="h-8 flex-1 font-mono-editor text-xs" />
          )}
          {(a.kind === "jsonpath-exists" || a.kind === "jsonpath-eq") && (
            <Input value={a.path} onChange={(e) => update(a.id, { path: e.target.value })} placeholder="$.path" className="h-8 flex-1 font-mono-editor text-xs" />
          )}
          {a.kind === "jsonpath-eq" && (
            <Input value={a.value} onChange={(e) => update(a.id, { value: e.target.value })} placeholder="JSON value" className="h-8 flex-1 font-mono-editor text-xs" />
          )}
          {a.kind === "response-time-lt" && (
            <Input type="number" value={a.ms} onChange={(e) => update(a.id, { ms: Number(e.target.value) })} className="h-8 w-28 font-mono-editor text-xs" />
          )}
          {a.kind === "body-contains" && (
            <Input value={a.substring} onChange={(e) => update(a.id, { substring: e.target.value })} placeholder="substring" className="h-8 flex-1 font-mono-editor text-xs" />
          )}
          <button onClick={() => remove(a.id)} className="ml-auto rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground" title="Remove">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <div className="flex flex-wrap gap-1">
        {ASSERTION_KINDS.map((k) => (
          <button key={k} onClick={() => add(k)} className="rounded border px-2 py-1 text-[11px] hover:bg-accent">
            + {k}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Response viewer ───────────────────────────────────────────────────────
function ResponseView({ result, onDiff }: { result: RunResult; onDiff: () => void }) {
  const [tab, setTab] = useState("body");
  const status = result.response?.status ?? 0;
  const statusColor = status === 0 ? "text-red-300" : status < 200 ? "text-sky-300" : status < 300 ? "text-emerald-300" : status < 400 ? "text-amber-300" : "text-red-400";
  const failedAssertions = result.assertions.filter((a) => !a.pass).length;
  return (
    <div className="rounded-md border bg-card p-3">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {result.response ? (
          <>
            <span className={statusColor}>{result.response.status} {result.response.statusText}</span>
            <span className="text-muted-foreground">
              {result.ms} ms · {result.response.size.toLocaleString()} bytes · {result.response.bodyKind}
            </span>
          </>
        ) : (
          <span className="text-red-300">Request failed</span>
        )}
        {result.assertions.length > 0 && (
          <span className={failedAssertions === 0 ? "text-emerald-300" : "text-red-300"}>
            {failedAssertions === 0 ? "All assertions passed" : `${failedAssertions} assertion(s) failed`}
          </span>
        )}
        <div className="ml-auto flex items-center gap-1">
          {result.response?.bodyKind === "json" && (
            <Button size="sm" variant="outline" onClick={onDiff} title="Diff with another JSON in the structural diff tool">
              <GitCompare /> Diff
            </Button>
          )}
          {result.response && (
            <Button size="sm" variant="outline" onClick={() => copyToClipboard(result.response!.body)}>
              <Copy /> Copy body
            </Button>
          )}
        </div>
      </div>
      {result.error && <div className="mt-2 rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{result.error}</div>}
      {result.response && (
        <Tabs value={tab} onValueChange={setTab} className="mt-2">
          <TabsList>
            <TabsTrigger value="body">Body</TabsTrigger>
            <TabsTrigger value="headers">Headers ({result.response.headers.length})</TabsTrigger>
            <TabsTrigger value="assertions">Assertions ({result.assertions.length})</TabsTrigger>
            <TabsTrigger value="request">Request</TabsTrigger>
          </TabsList>
          <TabsContent value="body">
            <pre className="max-h-[50vh] overflow-auto rounded border bg-background p-2 font-mono-editor text-xs">{result.response.body}</pre>
          </TabsContent>
          <TabsContent value="headers">
            <pre className="max-h-[50vh] overflow-auto rounded border bg-background p-2 font-mono-editor text-xs">
              {result.response.headers.map(([k, v]) => `${k}: ${v}`).join("\n")}
            </pre>
          </TabsContent>
          <TabsContent value="assertions">
            <ul className="space-y-1 text-xs">
              {result.assertions.length === 0 && <li className="text-muted-foreground">No assertions defined.</li>}
              {result.assertions.map((a) => (
                <li key={a.id} className={"rounded border px-2 py-1 " + (a.pass ? "border-emerald-500/40 bg-emerald-500/10" : "border-red-500/40 bg-red-500/10")}>
                  <span className={a.pass ? "text-emerald-300" : "text-red-300"}>{a.pass ? "✓" : "✗"} </span>
                  <span>{a.label}</span>
                  {a.detail && <span className="ml-2 text-muted-foreground">— {a.detail}</span>}
                </li>
              ))}
            </ul>
          </TabsContent>
          <TabsContent value="request">
            <pre className="max-h-[50vh] overflow-auto rounded border bg-background p-2 font-mono-editor text-xs">
              {result.request.method} {result.request.url}
              {"\n"}
              {result.request.headers.map(([k, v]) => `${k}: ${v}`).join("\n")}
              {result.request.body ? `\n\n${result.request.body}` : ""}
            </pre>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

// ─── Snippet generators ────────────────────────────────────────────────────
function generateSnippets(spec: RequestSpec): { fetchCode: string; curl: string; httpie: string } {
  const headers: Record<string, string> = {};
  for (const h of spec.headers) if (h.enabled && h.key) headers[h.key] = h.value;
  if (spec.auth.kind === "bearer") headers["Authorization"] = `Bearer ${spec.auth.token}`;
  if (spec.auth.kind === "basic") headers["Authorization"] = "Basic " + btoa(`${spec.auth.username}:${spec.auth.password}`);
  if (spec.auth.kind === "apikey" && spec.auth.in === "header") headers[spec.auth.key] = spec.auth.value;
  const params = spec.params.filter((p) => p.enabled && p.key);
  const qs = params.length ? "?" + params.map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join("&") : "";
  const url = `${spec.url}${qs}`;
  let bodyLiteral: string | null = null;
  if (spec.body.mode === "json" || spec.body.mode === "raw") bodyLiteral = spec.body.raw;
  else if (spec.body.mode === "graphql") {
    let variables: unknown = {};
    try {
      variables = spec.body.variables.trim() ? JSON.parse(spec.body.variables) : {};
    } catch {
      variables = {};
    }
    bodyLiteral = JSON.stringify({ query: spec.body.query, variables });
  }

  const fetchOpts: string[] = [];
  if (spec.method !== "GET") fetchOpts.push(`method: ${JSON.stringify(spec.method)}`);
  if (Object.keys(headers).length) fetchOpts.push(`headers: ${JSON.stringify(headers, null, 2).replace(/\n/g, "\n  ")}`);
  if (bodyLiteral !== null) fetchOpts.push(`body: ${JSON.stringify(bodyLiteral)}`);
  const fetchCode = `await fetch(${JSON.stringify(url)}${fetchOpts.length ? `, {\n  ${fetchOpts.join(",\n  ")}\n}` : ""});`;

  const curl = [
    `curl -X ${spec.method}`,
    ...Object.entries(headers).map(([k, v]) => `  -H "${k}: ${v}"`),
    bodyLiteral ? `  --data ${JSON.stringify(bodyLiteral)}` : "",
    `  "${url}"`,
  ].filter(Boolean).join(" \\\n");

  const httpie = [`http ${spec.method} ${url}`, ...Object.entries(headers).map(([k, v]) => `${k}:${JSON.stringify(v)}`)].join(" ");
  return { fetchCode, curl, httpie };
}

// ─── Main component ────────────────────────────────────────────────────────
export default function ApiWorkbench() {
  const [specJson, setSpecJson] = useDraft(SLUG, "spec", JSON.stringify(defaultSpec()));
  const spec = useMemo<RequestSpec>(() => {
    try { return JSON.parse(specJson) as RequestSpec; } catch { return defaultSpec(); }
  }, [specJson]);
  const setSpec = (next: RequestSpec) => setSpecJson(JSON.stringify(next));
  const patchSpec = (patch: Partial<RequestSpec>) => setSpec({ ...spec, ...patch });

  const [envs, setEnvs] = useState<Environment[]>([]);
  const [activeEnvId, setActiveEnvId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [tab, setTab] = useState("params");
  const [snippetTab, setSnippetTab] = useState("fetch");
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [sourceCollectionId, setSourceCollectionId] = useState<string | null>(null);
  const [sourceFolderPath, setSourceFolderPath] = useState<number[] | null>(null);
  const [requestName, setRequestName] = useState<string>("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    Promise.all([apiStore.listEnvironments(), apiStore.getActiveEnvId()]).then(([list, id]) => {
      setEnvs(list);
      setActiveEnvId(id);
    });
  }, []);

  useEffect(() => {
    const h = consumeHandoff(SLUG);
    if (!h) return;
    try {
      const payload = JSON.parse(h.value) as RequestHandoff;
      if (payload.request) {
        setSpec(payload.request.spec);
        setActiveRequestId(payload.request.id);
        setSourceCollectionId(payload.collectionId ?? null);
        setSourceFolderPath(payload.folderPath ?? null);
        setRequestName(payload.request.name);
      } else if (payload.spec) {
        setSpec(payload.spec);
        setActiveRequestId(null);
        setSourceCollectionId(null);
        setSourceFolderPath(null);
        setRequestName("");
      }
    } catch { /* ignore malformed handoff */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeEnv = envs.find((e) => e.id === activeEnvId) ?? null;
  const envVars = useMemo(() => {
    const out: Record<string, string> = {};
    if (activeEnv) for (const v of activeEnv.vars) out[v.key] = v.value;
    return out;
  }, [activeEnv]);

  const send = async () => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setBusy(true);
    setResult(null);
    try {
      const r = await executeRequest(spec, envVars, { signal: ctrl.signal });
      setResult(r);
    } catch (e) {
      setResult({ ok: false, ms: 0, request: { method: spec.method, url: spec.url, headers: [], body: null }, assertions: [], error: e instanceof Error ? e.message : "Unknown error" });
    } finally {
      setBusy(false);
    }
  };

  const cancel = () => { abortRef.current?.abort(); setBusy(false); };

  const sendToDiff = () => {
    if (!result?.response) return;
    sendHandoff("json-diff", result.response.body, "a");
    window.location.hash = "#/tools/json-diff";
  };

  const pasteCurl = async () => {
    const txt = prompt("Paste curl command:");
    if (!txt) return;
    try {
      const imported = importCurl(txt);
      setSpec(imported);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Invalid curl");
    }
  };

  const snippets = useMemo(() => generateSnippets(spec), [spec]);

  const saveAs = async () => {
    const name = prompt("Request name:", requestName || `${spec.method} ${spec.url}`);
    if (!name) return;
    const handoffPayload: RequestHandoff = {
      request: { id: activeRequestId ?? newId(), name, spec },
      collectionId: sourceCollectionId ?? undefined,
      folderPath: sourceFolderPath ?? undefined,
    };
    sendHandoff("api-collections", JSON.stringify(handoffPayload));
    window.location.hash = "#/tools/api-collections";
  };

  return (
    <ToolShell
      title="API Workbench"
      description="Build, send, and assert real HTTP requests. Variables resolve from the active environment."
      about={
        <>
          The browser blocks responses from servers that don't send <code>Access-Control-Allow-Origin</code> for this origin.
          Public APIs and APIs you control are fine; corporate APIs usually aren't. Use the snippets panel to copy the request
          out to a backend if you hit CORS.
        </>
      }
      actions={
        <div className="flex items-center gap-2">
          <select
            value={activeEnvId ?? ""}
            onChange={(e) => { const id = e.target.value || null; setActiveEnvId(id); apiStore.setActiveEnvId(id); }}
            className="h-8 rounded-md border bg-background px-2 text-xs"
            title="Active environment"
          >
            <option value="">No environment</option>
            {envs.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <Button size="sm" variant="outline" onClick={pasteCurl} title="Paste curl">
            <Wand2 /> Import curl
          </Button>
          <Button size="sm" variant="outline" onClick={saveAs}>
            <Save /> Save to Collection
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        {requestName && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Loaded:</span>
            <span className="font-medium text-foreground">{requestName}</span>
            <button onClick={() => { setActiveRequestId(null); setRequestName(""); }} className="ml-1 rounded p-0.5 hover:bg-accent" title="Detach">
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={spec.method}
            onChange={(e) => patchSpec({ method: e.target.value })}
            className="h-9 w-24 rounded-md border bg-background px-2 text-sm"
          >
            {METHODS.map((m) => <option key={m}>{m}</option>)}
          </select>
          <Input
            value={spec.url}
            onChange={(e) => patchSpec({ url: e.target.value })}
            placeholder="https://api.example.com/users  ({{base}}/users)"
            className="min-w-[260px] flex-1 font-mono-editor"
          />
          {busy ? (
            <Button onClick={cancel} variant="destructive">Cancel</Button>
          ) : (
            <Button onClick={send}>
              <Send /> Send
            </Button>
          )}
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="params">Params ({spec.params.filter((p) => p.enabled).length})</TabsTrigger>
            <TabsTrigger value="headers">Headers ({spec.headers.filter((h) => h.enabled).length})</TabsTrigger>
            <TabsTrigger value="auth">Auth ({spec.auth.kind})</TabsTrigger>
            <TabsTrigger value="body">Body ({spec.body.mode})</TabsTrigger>
            <TabsTrigger value="pre">Pre-script</TabsTrigger>
            <TabsTrigger value="tests">Tests ({spec.assertions.length})</TabsTrigger>
            <TabsTrigger value="snippets">Snippets</TabsTrigger>
          </TabsList>
          <TabsContent value="params">
            <KvTable
              rows={spec.params as unknown as Param[]}
              onChange={(rows) => patchSpec({ params: rows as Param[] })}
            />
          </TabsContent>
          <TabsContent value="headers">
            <KvTable
              rows={spec.headers as unknown as Header[]}
              onChange={(rows) => patchSpec({ headers: rows as Header[] })}
              keyPlaceholder="Header name"
              valuePlaceholder="Header value"
            />
          </TabsContent>
          <TabsContent value="auth">
            <AuthEditor auth={spec.auth} onChange={(a) => patchSpec({ auth: a })} />
          </TabsContent>
          <TabsContent value="body">
            <BodyEditor body={spec.body} onChange={(b) => patchSpec({ body: b })} />
          </TabsContent>
          <TabsContent value="pre">
            <div className="space-y-2">
              <div className="text-xs text-muted-foreground">
                Runs before each request. Supported calls: <code>pm.variables.set(k, v)</code>, <code>pm.headers.set(k, v)</code>, <code>console.log()</code>.
                Values can be quoted strings, <code>Date.now()</code>, <code>crypto.randomUUID()</code>, or <code>pm.variables.get(k)</code>. Errors abort the request.
              </div>
              <Textarea
                value={spec.preScript}
                onChange={(e) => patchSpec({ preScript: e.target.value })}
                placeholder={`// Example:\npm.variables.set("ts", String(Date.now()));\npm.headers.set("X-Request-Id", crypto.randomUUID());`}
                className="min-h-[200px]"
              />
            </div>
          </TabsContent>
          <TabsContent value="tests">
            <AssertionsEditor assertions={spec.assertions} onChange={(a) => patchSpec({ assertions: a })} />
          </TabsContent>
          <TabsContent value="snippets">
            <Tabs value={snippetTab} onValueChange={setSnippetTab}>
              <TabsList>
                <TabsTrigger value="fetch">fetch</TabsTrigger>
                <TabsTrigger value="curl">curl</TabsTrigger>
                <TabsTrigger value="httpie">HTTPie</TabsTrigger>
              </TabsList>
              <TabsContent value="fetch">
                <SnippetBox text={snippets.fetchCode} />
              </TabsContent>
              <TabsContent value="curl">
                <SnippetBox text={snippets.curl} />
              </TabsContent>
              <TabsContent value="httpie">
                <SnippetBox text={snippets.httpie} />
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>

        {result && <ResponseView result={result} onDiff={sendToDiff} />}
      </div>
    </ToolShell>
  );
}

function SnippetBox({ text }: { text: string }) {
  return (
    <div className="relative">
      <Textarea value={text} readOnly className="min-h-[180px]" />
      <Button size="sm" variant="outline" onClick={() => copyToClipboard(text)} className="absolute right-2 top-2">
        <Copy /> Copy
      </Button>
    </div>
  );
}
