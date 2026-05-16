import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

function base64UrlDecode(s: string): string {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const SAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkphbmUgRG9lIiwiaWF0IjoxNzEwMDAwMDAwLCJleHAiOjE5OTk5OTk5OTl9.Hk2aZpZ6m5jR6vJqyAhJq5l_g8oS3a4O3vJxqWqg5cE";

export default function JwtDecoder() {
  const [token, setToken] = useState(SAMPLE);

  const parts = useMemo(() => {
    const [h, p, s = ""] = token.trim().split(".");
    let header = "", payload = "", error: string | null = null;
    try {
      if (!h || !p) throw new Error("Token must have 3 parts");
      header = JSON.stringify(JSON.parse(base64UrlDecode(h)), null, 2);
      payload = JSON.stringify(JSON.parse(base64UrlDecode(p)), null, 2);
    } catch (e) {
      error = e instanceof Error ? e.message : "Invalid token";
    }
    return { header, payload, signature: s, error };
  }, [token]);

  const exp = useMemo(() => {
    try {
      const obj = JSON.parse(parts.payload || "{}");
      if (typeof obj.exp === "number") {
        const d = new Date(obj.exp * 1000);
        return `${d.toISOString()} (${d > new Date() ? "valid" : "EXPIRED"})`;
      }
    } catch { /* empty */ }
    return null;
  }, [parts.payload]);

  return (
    <ToolShell
      title="JWT Decoder"
      description="Decode the header, payload, and signature of a JSON Web Token. No network calls."
      about={
        <>
          Decoding is not verification — never trust the contents without verifying the signature. Use the JWT Verifier
          for HS256/RS256/ES256 checks. The signature shown here is opaque bytes; without the corresponding key it can
          only be "matches/doesn't match," not "is this token genuine."
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <Label>JWT</Label>
          <Textarea value={token} onChange={(e) => setToken(e.target.value)} className="mt-1 min-h-[120px] break-all" />
          {parts.error && <div className="mt-1 text-sm text-destructive">{parts.error}</div>}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <Label>Header</Label>
            <Textarea value={parts.header} readOnly className="mt-1 min-h-[200px]" />
          </div>
          <div>
            <Label>Payload</Label>
            <Textarea value={parts.payload} readOnly className="mt-1 min-h-[200px]" />
            {exp && <div className="mt-1 text-xs text-muted-foreground">exp: {exp}</div>}
          </div>
        </div>
        <div>
          <Label>Signature (not verified — JWTs need the secret)</Label>
          <div className="mt-1 break-all rounded-md border bg-card p-3 font-mono-editor text-xs text-muted-foreground">
            {parts.signature || "(none)"}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
