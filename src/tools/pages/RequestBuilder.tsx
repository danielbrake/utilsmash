import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

function parseHeaders(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const c = line.indexOf(":");
    if (c <= 0) continue;
    const name = line.slice(0, c).trim();
    const value = line.slice(c + 1).trim();
    if (name && value) out[name] = value;
  }
  return out;
}

export default function RequestBuilder() {
  const [method, setMethod] = useState("POST");
  const [url, setUrl] = useState("https://api.example.com/users");
  const [headers, setHeaders] = useState("content-type: application/json\nauthorization: Bearer TOKEN");
  const [body, setBody] = useState('{\n  "name": "Ada"\n}');
  const snippets = useMemo(() => {
    const headerObj = parseHeaders(headers);
    const headerLines = Object.entries(headerObj).map(([k, v]) => `  "${k}": "${v}"`).join(",\n");
    const fetchCode = `await fetch("${url}", {\n  method: "${method}",\n  headers: {\n${headerLines}\n  },\n  body: ${JSON.stringify(body)}\n});`;
    const curl = [`curl -X ${method}`, ...Object.entries(headerObj).map(([k, v]) => `  -H "${k}: ${v}"`), body ? `  --data ${JSON.stringify(body)}` : "", `  "${url}"`].filter(Boolean).join(" \\\n");
    const httpie = [`http ${method} ${url}`, ...Object.entries(headerObj).map(([k, v]) => `${k}:${JSON.stringify(v)}`)].join(" ");
    return { fetchCode, curl, httpie };
  }, [method, url, headers, body]);

  return (
    <ToolShell title="Request Builder" description="Build request snippets locally without sending network traffic.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="grid grid-cols-[120px_1fr] gap-2">
            <div><Label>Method</Label><Input value={method} onChange={(e) => setMethod(e.target.value.toUpperCase())} className="mt-1" /></div>
            <div><Label>URL</Label><Input value={url} onChange={(e) => setUrl(e.target.value)} className="mt-1" /></div>
          </div>
          <div><Label>Headers</Label><Textarea value={headers} onChange={(e) => setHeaders(e.target.value)} className="mt-1 min-h-[140px] font-mono-editor" /></div>
          <div><Label>Body</Label><Textarea value={body} onChange={(e) => setBody(e.target.value)} className="mt-1 min-h-[180px] font-mono-editor" /></div>
        </div>
        <div className="space-y-3">
          <div><Label>fetch</Label><Textarea value={snippets.fetchCode} readOnly className="mt-1 min-h-[180px] font-mono-editor" /></div>
          <div><Label>curl</Label><Textarea value={snippets.curl} readOnly className="mt-1 min-h-[150px] font-mono-editor" /></div>
          <div><Label>HTTPie</Label><Textarea value={snippets.httpie} readOnly className="mt-1 min-h-[80px] font-mono-editor" /></div>
        </div>
      </div>
    </ToolShell>
  );
}
