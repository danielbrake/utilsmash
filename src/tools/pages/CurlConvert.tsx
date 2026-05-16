import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { HistoryDropdown } from "@/components/HistoryDropdown";
import { Copy } from "lucide-react";

const SAMPLE = `curl -X POST 'https://api.example.com/v1/users' \\
  -H 'Authorization: Bearer abc123' \\
  -H 'Content-Type: application/json' \\
  -d '{"name":"Ada","role":"admin"}'`;

interface Parsed {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string | null;
}

function tokenize(cmd: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < cmd.length) {
    while (i < cmd.length && /\s/.test(cmd[i])) i++;
    if (i >= cmd.length) break;
    const q = cmd[i];
    if (q === "'" || q === '"') {
      i++;
      let buf = "";
      while (i < cmd.length && cmd[i] !== q) {
        if (cmd[i] === "\\" && cmd[i + 1] === q) { buf += q; i += 2; }
        else { buf += cmd[i++]; }
      }
      i++;
      out.push(buf);
    } else {
      let buf = "";
      while (i < cmd.length && !/\s/.test(cmd[i])) {
        if (cmd[i] === "\\" && cmd[i + 1] === "\n") { i += 2; }
        else buf += cmd[i++];
      }
      if (buf) out.push(buf);
    }
  }
  return out;
}

function parseCurl(text: string): Parsed | { error: string } {
  const flat = text.replace(/\\\n/g, " ").trim();
  if (!/^curl\b/i.test(flat)) return { error: "Expected command to start with `curl`" };
  const tokens = tokenize(flat).slice(1);
  const headers: Record<string, string> = {};
  let url = "", method = "GET", body: string | null = null;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === "-X" || t === "--request") { method = (tokens[++i] || "GET").toUpperCase(); }
    else if (t === "-H" || t === "--header") {
      const h = tokens[++i] || "";
      const c = h.indexOf(":");
      if (c > 0) headers[h.slice(0, c).trim()] = h.slice(c + 1).trim();
    } else if (t === "-d" || t === "--data" || t === "--data-raw" || t === "--data-binary") {
      body = (body ?? "") + (tokens[++i] || "");
      if (method === "GET") method = "POST";
    } else if (t === "-u" || t === "--user") {
      const u = tokens[++i] || "";
      headers["Authorization"] = "Basic " + btoa(u);
    } else if (t === "-A" || t === "--user-agent") {
      headers["User-Agent"] = tokens[++i] || "";
    } else if (t === "-e" || t === "--referer") {
      headers["Referer"] = tokens[++i] || "";
    } else if (t === "-k" || t === "--insecure" || t === "--compressed" || t === "-i" || t === "--silent" || t === "-s" || t === "-L" || t === "--location") {
      /* ignored for translation */
    } else if (t.startsWith("-")) {
      // unknown flag — skip its value if it looks like one
      if (tokens[i + 1] && !tokens[i + 1].startsWith("-")) i++;
    } else if (!url) url = t;
  }
  if (!url) return { error: "Could not find URL in curl command" };
  return { url, method, headers, body };
}

function toFetch(p: Parsed): string {
  const opts: string[] = [];
  if (p.method !== "GET") opts.push(`method: ${JSON.stringify(p.method)}`);
  if (Object.keys(p.headers).length) opts.push(`headers: ${JSON.stringify(p.headers, null, 2).replace(/\n/g, "\n  ")}`);
  if (p.body !== null) opts.push(`body: ${JSON.stringify(p.body)}`);
  return `fetch(${JSON.stringify(p.url)}${opts.length ? `, {\n  ${opts.join(",\n  ")}\n}` : ""})\n  .then((r) => r.json())\n  .then(console.log);`;
}

function toAxios(p: Parsed): string {
  const config: string[] = [`url: ${JSON.stringify(p.url)}`, `method: ${JSON.stringify(p.method.toLowerCase())}`];
  if (Object.keys(p.headers).length) config.push(`headers: ${JSON.stringify(p.headers, null, 2).replace(/\n/g, "\n  ")}`);
  if (p.body !== null) {
    let parsed: unknown = p.body;
    try { parsed = JSON.parse(p.body); } catch { /* keep as string */ }
    config.push(`data: ${typeof parsed === "string" ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2).replace(/\n/g, "\n  ")}`);
  }
  return `axios({\n  ${config.join(",\n  ")}\n}).then((r) => console.log(r.data));`;
}

export default function CurlConvert() {
  const [text, setText] = useState(SAMPLE);

  const result = useMemo(() => {
    const p = parseCurl(text);
    if ("error" in p) return { error: p.error };
    return { fetch: toFetch(p), axios: toAxios(p) };
  }, [text]);

  return (
    <ToolShell
      title="cURL → fetch / Axios"
      description="Paste a curl command and get equivalent JavaScript."
      actions={<HistoryDropdown slug="curl" field="command" current={text} onPick={(v) => setText(v)} />}
    >
      <div>
        <Label>cURL command</Label>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[160px]" />
      </div>
      {"error" in result ? (
        <div className="mt-3 text-sm text-destructive">{result.error}</div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <Label>fetch</Label>
              <Button size="icon" variant="ghost" onClick={() => copyToClipboard(result.fetch)}><Copy /></Button>
            </div>
            <pre className="overflow-auto rounded-md border bg-card p-3 font-mono-editor text-xs">{result.fetch}</pre>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <Label>Axios</Label>
              <Button size="icon" variant="ghost" onClick={() => copyToClipboard(result.axios)}><Copy /></Button>
            </div>
            <pre className="overflow-auto rounded-md border bg-card p-3 font-mono-editor text-xs">{result.axios}</pre>
          </div>
        </div>
      )}
    </ToolShell>
  );
}
