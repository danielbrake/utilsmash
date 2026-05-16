import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useDraft } from "@/lib/drafts";
import { Trash2 } from "lucide-react";

interface Sim {
  id: string;
  ts: number;
  method: string;
  url: string;
  headers: string;
  body: string;
  parsedBody: unknown;
}

const SAMPLE_HEADERS = `Content-Type: application/json
X-Signature: t=1710000000,v1=abc123`;
const SAMPLE_BODY = `{"event":"order.created","data":{"id":42,"total":99.5}}`;

function parseHeaders(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of s.split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i < 0) continue;
    out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

export default function WebhookTester() {
  const [method, setMethod] = useState("POST");
  const [url, setUrl] = useState("/webhooks/orders");
  const [headers, setHeaders] = useDraft("webhook", "headers", SAMPLE_HEADERS);
  const [body, setBody] = useDraft("webhook", "body", SAMPLE_BODY);
  const [calls, setCalls] = useState<Sim[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  const send = () => {
    let parsed: unknown = body;
    try { parsed = JSON.parse(body); } catch { /* leave as string */ }
    const sim: Sim = {
      id: crypto.randomUUID(),
      ts: Date.now(),
      method,
      url,
      headers,
      body,
      parsedBody: parsed,
    };
    setCalls([sim, ...calls]);
    setSelected(sim.id);
  };

  const sel = calls.find((c) => c.id === selected) ?? calls[0];

  return (
    <ToolShell
      title="Webhook Tester (Simulator)"
      description="Compose a request, fire it locally, and inspect the structured payload."
      about={
        <>
          Doesn&apos;t actually receive webhooks from a remote server — it loops back through the simulator to help you
          shape and inspect payloads. For real webhook reception you need a public URL (ngrok, smee.io, your own backend).
          Pair with the HMAC tool to verify webhook signatures.
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-3">
          <div className="flex gap-2">
            <Input value={method} onChange={(e) => setMethod(e.target.value)} className="w-24" />
            <Input value={url} onChange={(e) => setUrl(e.target.value)} className="flex-1" />
            <Button onClick={send}>Send</Button>
          </div>
          <div>
            <Label>Headers</Label>
            <Textarea value={headers} onChange={(e) => setHeaders(e.target.value)} className="mt-1 min-h-[120px]" />
          </div>
          <div>
            <Label>Body</Label>
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} className="mt-1 min-h-[180px]" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label>History ({calls.length})</Label>
            {calls.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => { setCalls([]); setSelected(null); }}>
                <Trash2 /> Clear
              </Button>
            )}
          </div>
          <div className="max-h-40 overflow-auto rounded-md border bg-card">
            {calls.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelected(c.id)}
                className={`block w-full border-b px-3 py-1.5 text-left text-sm hover:bg-accent ${(sel?.id === c.id) ? "bg-accent" : ""}`}
              >
                <span className="font-mono-editor text-xs">{c.method}</span> {c.url}
                <span className="float-right text-xs text-muted-foreground">{new Date(c.ts).toLocaleTimeString()}</span>
              </button>
            ))}
            {calls.length === 0 && <div className="p-3 text-sm text-muted-foreground">No calls yet.</div>}
          </div>

          {sel && (
            <div className="rounded-md border bg-card p-3 text-xs">
              <div className="mb-1 text-muted-foreground">Parsed headers</div>
              <pre className="mb-3 font-mono-editor">{JSON.stringify(parseHeaders(sel.headers), null, 2)}</pre>
              <div className="mb-1 text-muted-foreground">Parsed body</div>
              <pre className="font-mono-editor">{typeof sel.parsedBody === "string" ? sel.parsedBody : JSON.stringify(sel.parsedBody, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
