import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

type Alg = "HS256" | "RS256" | "ES256";

function b64urlToBytes(s: string) {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4);
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

function bytesToB64url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function pemToBytes(pem: string) {
  const b64 = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

async function signHs256(data: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return bytesToB64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data))));
}

async function verifyHs256(data: string, secret: string, sig: string) {
  return (await signHs256(data, secret)) === sig;
}

async function verifyAsymmetric(alg: "RS256" | "ES256", pem: string, data: string, sig: string) {
  const bytes = pemToBytes(pem);
  const algoImport = alg === "RS256"
    ? { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }
    : { name: "ECDSA", namedCurve: "P-256" };
  const algoVerify = alg === "RS256"
    ? { name: "RSASSA-PKCS1-v1_5" }
    : { name: "ECDSA", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("spki", bytes, algoImport, false, ["verify"]);
  return crypto.subtle.verify(algoVerify, key, b64urlToBytes(sig), new TextEncoder().encode(data));
}

const SAMPLE_SECRET = "correct horse battery staple";

export default function JwtVerifier() {
  const [token, setToken] = useState("");
  const [alg, setAlg] = useState<Alg>("HS256");
  const [secret, setSecret] = useState(SAMPLE_SECRET);
  const [publicKey, setPublicKey] = useState("");
  const [status, setStatus] = useState<string>("Paste a token, pick the algorithm, and verify.");

  const decoded = useMemo(() => {
    try {
      const [h, p] = token.trim().split(".");
      if (!h || !p) return { header: "", payload: "", alg: null as Alg | null };
      const headerObj = JSON.parse(new TextDecoder().decode(b64urlToBytes(h))) as { alg?: string };
      const detectedAlg = (["HS256", "RS256", "ES256"] as const).find((a) => a === headerObj.alg) ?? null;
      return {
        header: JSON.stringify(headerObj, null, 2),
        payload: JSON.stringify(JSON.parse(new TextDecoder().decode(b64urlToBytes(p))), null, 2),
        alg: detectedAlg,
      };
    } catch {
      return { header: "", payload: "", alg: null as Alg | null };
    }
  }, [token]);

  const makeSample = async () => {
    const header = bytesToB64url(new TextEncoder().encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
    const payload = bytesToB64url(new TextEncoder().encode(JSON.stringify({ sub: "123", role: "admin", exp: Math.floor(Date.now() / 1000) + 3600 })));
    const data = `${header}.${payload}`;
    setToken(`${data}.${await signHs256(data, SAMPLE_SECRET)}`);
    setAlg("HS256");
    setSecret(SAMPLE_SECRET);
    setStatus("Sample HS256 token created.");
  };

  const verify = async () => {
    try {
      const [h, p, sig] = token.trim().split(".");
      if (!h || !p || !sig) throw new Error("Token must have three parts");
      const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(h))) as { alg?: string };
      if (header.alg && header.alg !== alg) {
        setStatus(`Header says alg=${header.alg}; you've selected ${alg}. Pick the matching algorithm.`);
        return;
      }
      const data = `${h}.${p}`;
      let ok = false;
      if (alg === "HS256") ok = await verifyHs256(data, secret, sig);
      else ok = await verifyAsymmetric(alg, publicKey, data, sig);
      setStatus(ok ? "Signature is valid." : "Signature does not match.");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Verification failed");
    }
  };

  const needsSecret = alg === "HS256";
  const needsPubKey = alg !== "HS256";

  return (
    <ToolShell title="JWT Verifier" description="Verify HS256, RS256, or ES256 JWT signatures locally.">
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <Label>Algorithm</Label>
            <select
              value={alg}
              onChange={(e) => setAlg(e.target.value as Alg)}
              className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm"
            >
              <option value="HS256">HS256 (HMAC + SHA-256)</option>
              <option value="RS256">RS256 (RSA + SHA-256)</option>
              <option value="ES256">ES256 (ECDSA P-256 + SHA-256)</option>
            </select>
          </div>
          <Button variant="outline" size="sm" onClick={makeSample}>Load HS256 sample</Button>
          <Button size="sm" onClick={verify}>Verify</Button>
          {decoded.alg && decoded.alg !== alg && (
            <span className="text-xs text-amber-300">Token header says alg={decoded.alg}.</span>
          )}
        </div>

        <div>
          <Label>JWT</Label>
          <Textarea value={token} onChange={(e) => setToken(e.target.value)} className="mt-1 min-h-[120px] font-mono-editor" />
        </div>

        {needsSecret && (
          <div>
            <Label>HS256 secret</Label>
            <Input value={secret} onChange={(e) => setSecret(e.target.value)} className="mt-1 font-mono-editor" />
          </div>
        )}
        {needsPubKey && (
          <div>
            <Label>Public key (SPKI PEM)</Label>
            <Textarea
              value={publicKey}
              onChange={(e) => setPublicKey(e.target.value)}
              placeholder={"-----BEGIN PUBLIC KEY-----\n…\n-----END PUBLIC KEY-----"}
              className="mt-1 min-h-[160px] font-mono-editor"
            />
            <div className="mt-1 text-xs text-muted-foreground">
              Generate one in the RSA / EC Keypair tool, then paste the public-key PEM here.
            </div>
          </div>
        )}

        <div className="rounded-md border bg-card p-3 text-sm">{status}</div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div><Label>Header</Label><Textarea value={decoded.header} readOnly className="mt-1 min-h-[180px] font-mono-editor" /></div>
          <div><Label>Payload</Label><Textarea value={decoded.payload} readOnly className="mt-1 min-h-[180px] font-mono-editor" /></div>
        </div>
      </div>
    </ToolShell>
  );
}
