import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

function pemToBytes(pem: string) {
  const b64 = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

function b64url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export default function JwtJwkConverter() {
  const [pem, setPem] = useState("");
  const [out, setOut] = useState("Paste an RSA or EC public key in SPKI PEM format.");

  const convert = async () => {
    try {
      const bytes = pemToBytes(pem);
      const attempts: { name: string; params: RsaHashedImportParams | EcKeyImportParams }[] = [
        { name: "RSA (SHA-256)", params: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" } },
        { name: "EC P-256", params: { name: "ECDSA", namedCurve: "P-256" } },
        { name: "EC P-384", params: { name: "ECDSA", namedCurve: "P-384" } },
        { name: "EC P-521", params: { name: "ECDSA", namedCurve: "P-521" } },
      ];
      let key: CryptoKey | null = null;
      let used = "";
      const errors: string[] = [];
      for (const a of attempts) {
        try {
          key = await crypto.subtle.importKey("spki", bytes, a.params, true, ["verify"]);
          used = a.name;
          break;
        } catch (e) {
          errors.push(`${a.name}: ${e instanceof Error ? e.message : "fail"}`);
        }
      }
      if (!key) throw new Error("Couldn't import key as RSA or any supported EC curve.\n" + errors.join("\n"));
      const jwk = await crypto.subtle.exportKey("jwk", key);
      // RFC 7638 thumbprint: canonical members only, lexicographically sorted, no whitespace.
      type J = { kty?: string; crv?: string; x?: string; y?: string; e?: string; n?: string };
      const j = jwk as J;
      const canonical: J =
        j.kty === "RSA" ? { e: j.e, kty: j.kty, n: j.n } :
        j.kty === "EC" ? { crv: j.crv, kty: j.kty, x: j.x, y: j.y } :
        j;
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(canonical)));
      setOut(JSON.stringify({ algorithm: used, jwk, thumbprint: b64url(new Uint8Array(digest)) }, null, 2));
    } catch (e) {
      setOut(e instanceof Error ? e.message : "Conversion failed");
    }
  };

  return (
    <ToolShell title="JWT / JWK Converter" description="Convert SPKI PEM public keys to JWK and derive a local thumbprint.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-2"><Label>Public key PEM</Label><Textarea value={pem} onChange={(e) => setPem(e.target.value)} className="min-h-[420px] font-mono-editor" /><Button onClick={convert}>Convert</Button></div>
        <div><Label>JWK</Label><Textarea value={out} readOnly className="mt-1 min-h-[460px] font-mono-editor" /></div>
      </div>
    </ToolShell>
  );
}
