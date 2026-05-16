import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { HistoryDropdown } from "@/components/HistoryDropdown";
import { pushHistory } from "@/lib/toolHistory";

interface Result {
  status: number;
  statusText: string;
  ms: number;
  headers: [string, string][];
  body: string;
  bodyKind: "json" | "text";
  size: number;
}

function parseHeaders(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const c = line.indexOf(":");
    if (c <= 0) continue;
    out[line.slice(0, c).trim()] = line.slice(c + 1).trim();
  }
  return out;
}

export default function HttpRunner() {
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("https://httpbin.org/json");
  const [headers, setHeaders] = useState("accept: application/json");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const send = async () => {
    setBusy(true);
    setErr(null);
    setResult(null);
    void pushHistory("http-runner", "url", `${method} ${url}`);
    const t = performance.now();
    try {
      const init: RequestInit = { method, headers: parseHeaders(headers) };
      if (method !== "GET" && method !== "HEAD" && body) init.body = body;
      const res = await fetch(url, init);
      const text = await res.text();
      const headerArr: [string, string][] = [];
      res.headers.forEach((v, k) => headerArr.push([k, v]));
      let kind: "json" | "text" = "text";
      let display = text;
      if (/^application\/(json|.*\+json)/.test(res.headers.get("content-type") ?? "")) {
        try { display = JSON.stringify(JSON.parse(text), null, 2); kind = "json"; } catch { /* fall back */ }
      }
      setResult({
        status: res.status,
        statusText: res.statusText,
        ms: Math.round(performance.now() - t),
        headers: headerArr,
        body: display,
        bodyKind: kind,
        size: text.length,
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Request failed (CORS / network)");
    } finally {
      setBusy(false);
    }
  };

  const color = (c: number) => c < 200 ? "text-sky-300" : c < 300 ? "text-emerald-300" : c < 400 ? "text-amber-300" : "text-red-400";

  return (
    <ToolShell
      title="HTTP Request Runner"
      description="Send real fetch requests from the browser. Subject to CORS — works best for public APIs that send CORS headers."
      about={
        <>
          The browser will block responses from servers that don't include <code>Access-Control-Allow-Origin</code>. Use the
          Request Builder if you only need a snippet to run from your own backend.
        </>
      }
      actions={
        <HistoryDropdown slug="http-runner" field="url" current={`${method} ${url}`} onPick={(v) => {
          const [m, ...rest] = v.split(" ");
          setMethod(m);
          setUrl(rest.join(" "));
        }} />
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <select value={method} onChange={(e) => setMethod(e.target.value)} className="h-9 w-24 rounded-md border bg-background px-2 text-sm">
            {["GET","POST","PUT","PATCH","DELETE","HEAD","OPTIONS"].map((m) => <option key={m}>{m}</option>)}
          </select>
          <Input value={url} onChange={(e) => setUrl(e.target.value)} className="flex-1 min-w-[260px] font-mono-editor" />
          <Button onClick={send} disabled={busy}>{busy ? "Sending…" : "Send"}</Button>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <Label>Headers</Label>
            <Textarea value={headers} onChange={(e) => setHeaders(e.target.value)} className="mt-1 min-h-[140px]" />
          </div>
          <div>
            <Label>Body (ignored for GET/HEAD)</Label>
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} className="mt-1 min-h-[140px]" />
          </div>
        </div>

        {err && <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{err}</div>}

        {result && (
          <div className="space-y-3 rounded-md border bg-card p-3">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className={color(result.status)}>{result.status} {result.statusText}</span>
              <span className="text-muted-foreground">{result.ms} ms · {result.size.toLocaleString()} bytes · {result.bodyKind}</span>
            </div>
            <div>
              <Label>Response headers</Label>
              <pre className="mt-1 max-h-40 overflow-auto font-mono-editor text-xs">
                {result.headers.map(([k, v]) => `${k}: ${v}`).join("\n")}
              </pre>
            </div>
            <div>
              <Label>Body</Label>
              <pre className="mt-1 max-h-[40vh] overflow-auto font-mono-editor text-xs">{result.body}</pre>
            </div>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
