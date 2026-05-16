import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface ParsedCookie {
  name: string;
  value: string;
  attrs: { key: string; value: string | true }[];
  warnings: string[];
}

function parseSetCookie(line: string): ParsedCookie {
  const parts = line.split(";").map((p) => p.trim());
  const [namePart, ...rest] = parts;
  const eq = namePart.indexOf("=");
  const name = eq >= 0 ? namePart.slice(0, eq).trim() : namePart;
  const value = eq >= 0 ? namePart.slice(eq + 1).trim() : "";
  const attrs: ParsedCookie["attrs"] = rest.map((p) => {
    const i = p.indexOf("=");
    if (i < 0) return { key: p, value: true };
    return { key: p.slice(0, i).trim(), value: p.slice(i + 1).trim() };
  });
  const warnings: string[] = [];
  const lower = (s: string) => s.toLowerCase();
  const hasSecure = attrs.some((a) => lower(a.key) === "secure");
  const hasHttpOnly = attrs.some((a) => lower(a.key) === "httponly");
  const sameSite = attrs.find((a) => lower(a.key) === "samesite");
  if (!hasSecure) warnings.push("Missing Secure — cookie sent over plain HTTP.");
  if (!hasHttpOnly) warnings.push("Missing HttpOnly — readable from JavaScript.");
  if (sameSite && typeof sameSite.value === "string" && sameSite.value.toLowerCase() === "none" && !hasSecure) warnings.push("SameSite=None requires Secure (browsers will reject).");
  if (!sameSite) warnings.push("No SameSite — browsers default to Lax.");
  return { name, value, attrs, warnings };
}

function parseCookieHeader(line: string): { name: string; value: string }[] {
  return line.split(";").map((p) => p.trim()).filter(Boolean).map((p) => {
    const i = p.indexOf("=");
    return { name: i >= 0 ? p.slice(0, i) : p, value: i >= 0 ? p.slice(i + 1) : "" };
  });
}

const SAMPLE_SET = `session=abc123; Path=/; Max-Age=3600; HttpOnly; Secure; SameSite=Lax
csrf=def-456; Path=/api; Secure
tracking=xyz; Domain=.example.com; SameSite=None`;
const SAMPLE_COOKIE = `session=abc123; csrf=def-456; locale=en-US; theme=dark`;

export default function Cookie() {
  const [mode, setMode] = useState<"set-cookie" | "cookie">("set-cookie");
  const [text, setText] = useState(SAMPLE_SET);

  const setCookies = useMemo(() => {
    if (mode !== "set-cookie") return [];
    return text.split(/\r?\n/).filter(Boolean).map(parseSetCookie);
  }, [text, mode]);

  const cookies = useMemo(() => {
    if (mode !== "cookie") return [];
    return text.split(/\r?\n/).filter(Boolean).flatMap(parseCookieHeader);
  }, [text, mode]);

  return (
    <ToolShell
      title="Cookie Parser"
      description="Decode Set-Cookie or Cookie headers and surface security gotchas."
      about={
        <>
          <code>HttpOnly</code> hides from JavaScript, <code>Secure</code> requires HTTPS, <code>SameSite</code>
          controls cross-site sending (browsers default to <code>Lax</code>). <code>SameSite=None</code> requires
          <code> Secure</code>. <code>Domain=.example.com</code> sends to all subdomains. <code>Max-Age</code> wins
          over <code>Expires</code> when both are set.
        </>
      }
    >
      <div className="mb-3 flex gap-2">
        <button onClick={() => { setMode("set-cookie"); setText(SAMPLE_SET); }} className={`rounded-md border px-3 py-1 text-sm ${mode === "set-cookie" ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>Set-Cookie</button>
        <button onClick={() => { setMode("cookie"); setText(SAMPLE_COOKIE); }} className={`rounded-md border px-3 py-1 text-sm ${mode === "cookie" ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>Cookie (request)</button>
      </div>
      <Label>{mode === "set-cookie" ? "Set-Cookie headers (one per line)" : "Cookie header"}</Label>
      <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[160px] font-mono-editor" />

      {mode === "set-cookie" ? (
        <div className="mt-4 space-y-3">
          {setCookies.map((c, i) => (
            <div key={i} className="rounded-md border bg-card p-3 text-sm">
              <div className="flex items-baseline gap-3">
                <span className="font-mono-editor font-semibold">{c.name}</span>
                <span className="break-all font-mono-editor text-xs text-muted-foreground">= {c.value}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {c.attrs.map((a, j) => (
                  <span key={j} className="rounded border px-2 py-0.5 font-mono-editor text-[11px]">
                    {a.key}{typeof a.value === "string" ? `=${a.value}` : ""}
                  </span>
                ))}
              </div>
              {c.warnings.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs text-amber-300">
                  {c.warnings.map((w, j) => <li key={j}>⚠ {w}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 overflow-auto rounded-md border bg-card">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground"><tr><th className="px-3 py-2 text-left">Name</th><th className="px-3 py-2 text-left">Value</th></tr></thead>
            <tbody className="font-mono-editor">
              {cookies.map((c, i) => (
                <tr key={i} className="border-t"><td className="px-3 py-1.5">{c.name}</td><td className="break-all px-3 py-1.5">{c.value}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ToolShell>
  );
}
