import { useEffect, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy } from "lucide-react";

const ALGOS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function toBase64(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
function constTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export default function Hmac() {
  const [mode, setMode] = useState<"sign" | "verify">("sign");
  const [algo, setAlgo] = useState<(typeof ALGOS)[number]>("SHA-256");
  const [secret, setSecret] = useState("super-secret");
  const [message, setMessage] = useState(`{"event":"order.created","data":{"id":42}}`);
  const [expectedHex, setExpectedHex] = useState("");
  const [hex, setHex] = useState("");
  const [b64, setB64] = useState("");
  const [verify, setVerify] = useState<null | "match" | "mismatch">(null);

  useEffect(() => {
    (async () => {
      try {
        const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: algo }, false, ["sign"]);
        const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
        const h = toHex(sig);
        setHex(h);
        setB64(toBase64(sig));
        if (mode === "verify") setVerify(constTimeEqual(h.toLowerCase(), expectedHex.trim().toLowerCase()) ? "match" : "mismatch");
      } catch (e) {
        setHex(e instanceof Error ? `Error: ${e.message}` : "Error");
        setB64("");
      }
    })();
  }, [secret, message, algo, mode, expectedHex]);

  return (
    <ToolShell
      title="HMAC Signer / Verifier"
      description="HMAC with SHA-1/256/384/512 via WebCrypto. Use for signing webhooks, JWTs, etc."
      about={
        <>
          HMAC requires both parties to share the same secret — anyone with the secret can sign. For webhook
          verification, always compare digests with a constant-time check (this tool does that). SHA-1 is fine for
          HMAC despite collision weaknesses elsewhere, but SHA-256+ is preferred for new designs.
        </>
      }
      actions={
        <Button size="sm" variant="outline" onClick={() => copyToClipboard(hex)}>
          <Copy /> Copy hex
        </Button>
      }
    >
      <div className="mb-3 flex flex-wrap gap-3">
        <div>
          <Label>Mode</Label>
          <div className="mt-1 flex gap-1">
            <Button size="sm" variant={mode === "sign" ? "default" : "outline"} onClick={() => setMode("sign")}>Sign</Button>
            <Button size="sm" variant={mode === "verify" ? "default" : "outline"} onClick={() => setMode("verify")}>Verify</Button>
          </div>
        </div>
        <div>
          <Label>Algorithm</Label>
          <select value={algo} onChange={(e) => setAlgo(e.target.value as typeof algo)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
            {ALGOS.map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>Secret</Label>
          <Input value={secret} onChange={(e) => setSecret(e.target.value)} className="mt-1 font-mono-editor" />
          <div className="mt-3">
            <Label>Message</Label>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} className="mt-1 min-h-[180px]" />
          </div>
          {mode === "verify" && (
            <div className="mt-3">
              <Label>Expected hex</Label>
              <Input value={expectedHex} onChange={(e) => setExpectedHex(e.target.value)} className="mt-1 font-mono-editor" />
              {verify && (
                <div className={`mt-1 text-sm ${verify === "match" ? "text-emerald-400" : "text-destructive"}`}>
                  {verify === "match" ? "✓ Match" : "✗ Mismatch"}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="space-y-3">
          <div>
            <Label>Hex</Label>
            <Textarea readOnly value={hex} className="mt-1 min-h-[100px] break-all" />
          </div>
          <div>
            <Label>Base64</Label>
            <Textarea readOnly value={b64} className="mt-1 min-h-[100px] break-all" />
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
