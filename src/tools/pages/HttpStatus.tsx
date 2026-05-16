import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUrlState } from "@/lib/urlState";
import { ShareLinkButton } from "@/components/ShareLinkButton";

interface Status { code: number; name: string; desc: string }

const STATUSES: Status[] = [
  { code: 100, name: "Continue", desc: "Initial part of a request received; client should continue." },
  { code: 101, name: "Switching Protocols", desc: "Server is switching protocols as requested." },
  { code: 200, name: "OK", desc: "Standard success." },
  { code: 201, name: "Created", desc: "Resource created. Location header should point to it." },
  { code: 202, name: "Accepted", desc: "Request accepted but not yet processed." },
  { code: 204, name: "No Content", desc: "Success with no body." },
  { code: 206, name: "Partial Content", desc: "Range request fulfilled." },
  { code: 301, name: "Moved Permanently", desc: "Use the new URL forever." },
  { code: 302, name: "Found", desc: "Temporary redirect (legacy semantics)." },
  { code: 303, name: "See Other", desc: "Redirect — fetch the resource at another URI via GET." },
  { code: 304, name: "Not Modified", desc: "Cache is fresh; no body returned." },
  { code: 307, name: "Temporary Redirect", desc: "Preserves method and body." },
  { code: 308, name: "Permanent Redirect", desc: "Preserves method and body, permanently." },
  { code: 400, name: "Bad Request", desc: "Malformed syntax or invalid request." },
  { code: 401, name: "Unauthorized", desc: "Authentication required or failed." },
  { code: 402, name: "Payment Required", desc: "Reserved for future use; rarely seen." },
  { code: 403, name: "Forbidden", desc: "Authenticated but not allowed." },
  { code: 404, name: "Not Found", desc: "Resource doesn't exist." },
  { code: 405, name: "Method Not Allowed", desc: "Method not supported for this resource." },
  { code: 406, name: "Not Acceptable", desc: "No representation matches Accept headers." },
  { code: 408, name: "Request Timeout", desc: "Server timed out waiting for the request." },
  { code: 409, name: "Conflict", desc: "State conflict (e.g., edit conflict)." },
  { code: 410, name: "Gone", desc: "Resource was here, now permanently removed." },
  { code: 411, name: "Length Required", desc: "Content-Length header missing." },
  { code: 412, name: "Precondition Failed", desc: "If-Match / If-Unmodified-Since failed." },
  { code: 413, name: "Payload Too Large", desc: "Body exceeds server limits." },
  { code: 414, name: "URI Too Long", desc: "Request line too long." },
  { code: 415, name: "Unsupported Media Type", desc: "Content-Type not accepted." },
  { code: 418, name: "I'm a teapot", desc: "April Fools' / RFC 2324." },
  { code: 422, name: "Unprocessable Content", desc: "Semantic errors in body." },
  { code: 423, name: "Locked", desc: "Resource is locked (WebDAV)." },
  { code: 425, name: "Too Early", desc: "Server reluctant to process a replayed request." },
  { code: 426, name: "Upgrade Required", desc: "Client must switch protocols." },
  { code: 428, name: "Precondition Required", desc: "Server requires conditional request." },
  { code: 429, name: "Too Many Requests", desc: "Rate limited." },
  { code: 431, name: "Request Header Fields Too Large", desc: "Headers exceed server limits." },
  { code: 451, name: "Unavailable For Legal Reasons", desc: "Blocked by legal order." },
  { code: 500, name: "Internal Server Error", desc: "Unhandled error on server." },
  { code: 501, name: "Not Implemented", desc: "Method not supported by server." },
  { code: 502, name: "Bad Gateway", desc: "Upstream returned an invalid response." },
  { code: 503, name: "Service Unavailable", desc: "Overloaded or down for maintenance." },
  { code: 504, name: "Gateway Timeout", desc: "Upstream didn't respond in time." },
  { code: 505, name: "HTTP Version Not Supported", desc: "Server doesn't speak this HTTP version." },
  { code: 507, name: "Insufficient Storage", desc: "Server out of storage." },
  { code: 511, name: "Network Authentication Required", desc: "Client must auth to access network (captive portals)." },
];

function color(code: number) {
  if (code < 200) return "text-sky-300";
  if (code < 300) return "text-emerald-300";
  if (code < 400) return "text-amber-300";
  if (code < 500) return "text-orange-300";
  return "text-red-400";
}

export default function HttpStatus() {
  const [q, setQ] = useUrlState("q", "");

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return STATUSES;
    return STATUSES.filter((s) =>
      String(s.code).includes(needle) || s.name.toLowerCase().includes(needle) || s.desc.toLowerCase().includes(needle)
    );
  }, [q]);

  return (
    <ToolShell title="HTTP Status Codes" description="A searchable reference for the common status codes." actions={<ShareLinkButton />}>
      <div className="mb-3">
        <Label>Search</Label>
        <Input value={q} onChange={(e) => setQ(e.target.value)} className="mt-1" placeholder="404, redirect, rate limit…" />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <div key={s.code} className="rounded-md border bg-card p-3">
            <div className={`text-lg font-bold ${color(s.code)}`}>{s.code}</div>
            <div className="text-sm font-medium">{s.name}</div>
            <div className="mt-1 text-xs text-muted-foreground">{s.desc}</div>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
