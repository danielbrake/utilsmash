import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy } from "lucide-react";

type Alg = "HS256" | "RS256" | "ES256";

function b64url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function pemToBytes(pem: string) {
  const b64 = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

async function sign(alg: Alg, data: string, secretOrPem: string): Promise<Uint8Array> {
  const dataBytes = new TextEncoder().encode(data);
  if (alg === "HS256") {
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secretOrPem), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return new Uint8Array(await crypto.subtle.sign("HMAC", k, dataBytes));
  }
  const params = alg === "RS256"
    ? { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }
    : { name: "ECDSA", namedCurve: "P-256" };
  const signParams = alg === "RS256" ? { name: "RSASSA-PKCS1-v1_5" } : { name: "ECDSA", hash: "SHA-256" };
  const k = await crypto.subtle.importKey("pkcs8", pemToBytes(secretOrPem), params, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign(signParams, k, dataBytes));
}

export default function JwtSigner() {
  const [alg, setAlg] = useState<Alg>("HS256");
  const [header, setHeader] = useState(`{\n  "alg": "HS256",\n  "typ": "JWT"\n}`);
  const [payload, setPayload] = useState(`{\n  "sub": "123",\n  "name": "Ada",\n  "iat": ${Math.floor(Date.now() / 1000)},\n  "exp": ${Math.floor(Date.now() / 1000) + 3600}\n}`);
  const [secret, setSecret] = useState("super-secret");
  const [pem, setPem] = useState("");
  const [out, setOut] = useState<string>("");
  const [err, setErr] = useState<string | null>(null);

  const updateAlg = (a: Alg) => {
    setAlg(a);
    try {
      const h = JSON.parse(header);
      h.alg = a;
      setHeader(JSON.stringify(h, null, 2));
    } catch { /* keep header */ }
  };

  const doSign = async () => {
    setErr(null);
    setOut("");
    try {
      const h = b64url(new TextEncoder().encode(JSON.stringify(JSON.parse(header))));
      const p = b64url(new TextEncoder().encode(JSON.stringify(JSON.parse(payload))));
      const data = `${h}.${p}`;
      const sig = await sign(alg, data, alg === "HS256" ? secret : pem);
      setOut(`${data}.${b64url(sig)}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    }
  };

  return (
    <ToolShell
      title="JWT Signer"
      description="Create a signed JWT locally. Pairs with the Keypair tool (private PEM) and the JWT Verifier."
      about={
        <>
          Don&apos;t use this to sign real tokens for production traffic — issuers should sign on a server with key
          rotation. Useful for fixtures, replicating bugs from a "this token isn&apos;t accepted" report, or testing your
          verifier against forged tokens.
        </>
      }
      actions={out ? <Button size="sm" variant="outline" onClick={() => copyToClipboard(out)}><Copy /> Copy token</Button> : undefined}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <Label>Algorithm</Label>
            <select value={alg} onChange={(e) => updateAlg(e.target.value as Alg)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
              <option value="HS256">HS256</option><option value="RS256">RS256</option><option value="ES256">ES256</option>
            </select>
          </div>
          <Button onClick={doSign}>Sign</Button>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div><Label>Header</Label><Textarea value={header} onChange={(e) => setHeader(e.target.value)} className="mt-1 min-h-[140px]" /></div>
          <div><Label>Payload</Label><Textarea value={payload} onChange={(e) => setPayload(e.target.value)} className="mt-1 min-h-[140px]" /></div>
        </div>
        {alg === "HS256" ? (
          <div><Label>HS256 secret</Label><Input value={secret} onChange={(e) => setSecret(e.target.value)} className="mt-1 font-mono-editor" /></div>
        ) : (
          <div>
            <Label>Private key (PKCS#8 PEM)</Label>
            <Textarea value={pem} onChange={(e) => setPem(e.target.value)} className="mt-1 min-h-[140px] font-mono-editor" placeholder={"-----BEGIN PRIVATE KEY-----\n…\n-----END PRIVATE KEY-----"} />
          </div>
        )}
        {err && <div className="text-sm text-destructive">{err}</div>}
        {out && (
          <div><Label>Token</Label><Textarea value={out} readOnly className="mt-1 min-h-[120px] break-all font-mono-editor" /></div>
        )}
      </div>
    </ToolShell>
  );
}
