import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDraft } from "@/lib/drafts";

const SAMPLE = `HTTP/1.1 200 OK
Date: Wed, 15 May 2026 12:00:00 GMT
Content-Type: application/json; charset=utf-8
Content-Length: 1247
Cache-Control: public, max-age=300
ETag: "abc123"
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 998
Server: nginx/1.25.3`;

const NOTES: Record<string, string> = {
  "content-type": "Media type of the body. Includes charset for text.",
  "content-length": "Body size in bytes.",
  "cache-control": "How (and how long) caches may store the response.",
  "etag": "Opaque validator for cache revalidation (If-None-Match).",
  "last-modified": "Timestamp for If-Modified-Since revalidation.",
  "expires": "Absolute expiration (HTTP/1.0; prefer Cache-Control).",
  "authorization": "Credentials for the request (Bearer, Basic, …).",
  "set-cookie": "Server sets a cookie on the client.",
  "cookie": "Cookies the client is sending.",
  "user-agent": "Client identification string.",
  "accept": "Media types the client can handle.",
  "accept-encoding": "Compressions the client accepts (gzip, br, …).",
  "content-encoding": "Compression applied to the body.",
  "location": "Redirect target or new resource location.",
  "host": "Target host (HTTP/1.1 mandatory).",
  "referer": "Previous page (typo preserved by RFC).",
  "strict-transport-security": "HSTS — force HTTPS for max-age.",
  "x-frame-options": "Clickjacking protection (DENY, SAMEORIGIN).",
  "content-security-policy": "What origins may load resources / run scripts.",
  "access-control-allow-origin": "CORS — which origins can read this response.",
  "x-ratelimit-limit": "Total requests allowed in a window.",
  "x-ratelimit-remaining": "Requests remaining in the current window.",
  "x-ratelimit-reset": "When the rate-limit window resets.",
  "server": "Server software (often stripped for security).",
  "date": "When the response was generated.",
  "via": "Intermediate proxies the message went through.",
};

interface Row { name: string; value: string; note?: string }

function parse(text: string): { startLine?: string; rows: Row[] } {
  const lines = text.split(/\r?\n/);
  let startLine: string | undefined;
  if (lines[0] && /^(HTTP\/|[A-Z]+ )/.test(lines[0])) startLine = lines.shift();
  const rows: Row[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const c = trimmed.indexOf(":");
    if (c < 0) continue;
    const name = trimmed.slice(0, c).trim();
    const value = trimmed.slice(c + 1).trim();
    rows.push({ name, value, note: NOTES[name.toLowerCase()] });
  }
  return { startLine, rows };
}

export default function HeaderExplorer() {
  const [text, setText] = useDraft("headers", "input", SAMPLE);
  const { startLine, rows } = useMemo(() => parse(text), [text]);

  return (
    <ToolShell title="HTTP Header Explorer" description="Paste raw HTTP headers; get them explained.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>Raw HTTP headers</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[360px]" />
        </div>
        <div>
          <Label>Parsed</Label>
          <div className="mt-1 max-h-[60vh] overflow-auto rounded-md border bg-card">
            {startLine && <div className="border-b bg-muted/40 px-3 py-2 font-mono-editor text-xs">{startLine}</div>}
            <table className="w-full text-sm">
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-t align-top">
                    <td className="w-1/3 px-3 py-2 font-mono-editor text-xs">{r.name}</td>
                    <td className="px-3 py-2">
                      <div className="font-mono-editor text-xs break-words">{r.value}</div>
                      {r.note && <div className="mt-1 text-[11px] text-muted-foreground">{r.note}</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
