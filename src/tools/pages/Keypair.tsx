import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { copyToClipboard } from "@/lib/utils";
import { Copy } from "lucide-react";

type AlgoKind = "RSA" | "EC";
type RsaSize = 2048 | 3072 | 4096;
type EcCurve = "P-256" | "P-384" | "P-521";

function toPem(label: string, bytes: ArrayBuffer): string {
  const b64 = btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const wrapped = b64.match(/.{1,64}/g)?.join("\n") ?? b64;
  return `-----BEGIN ${label}-----\n${wrapped}\n-----END ${label}-----`;
}

export default function Keypair() {
  const [algo, setAlgo] = useState<AlgoKind>("EC");
  const [rsaSize, setRsaSize] = useState<RsaSize>(2048);
  const [curve, setCurve] = useState<EcCurve>("P-256");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ priv: string; pub: string; jwk: string } | null>(null);

  const generate = async () => {
    setBusy(true);
    setOut(null);
    try {
      const algoParams: RsaHashedKeyGenParams | EcKeyGenParams =
        algo === "RSA"
          ? {
              name: "RSASSA-PKCS1-v1_5",
              modulusLength: rsaSize,
              publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
              hash: "SHA-256",
            }
          : { name: "ECDSA", namedCurve: curve };
      const kp = await crypto.subtle.generateKey(algoParams, true, ["sign", "verify"]) as CryptoKeyPair;
      const pkcs8 = await crypto.subtle.exportKey("pkcs8", kp.privateKey);
      const spki = await crypto.subtle.exportKey("spki", kp.publicKey);
      const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
      setOut({
        priv: toPem("PRIVATE KEY", pkcs8),
        pub: toPem("PUBLIC KEY", spki),
        jwk: JSON.stringify(jwk, null, 2),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolShell
      title="RSA / EC Keypair Generator"
      description="Generate a keypair with WebCrypto. Private keys never leave your machine."
      about={
        <>
          PKCS#8 = private key wire format. SPKI = public key wire format. Share the SPKI; keep the PKCS#8 secret.
          The JWK is the same private key in JSON form. EC (especially P-256) gives smaller signatures than RSA-2048
          at equivalent security and is preferred for new code unless you specifically need RSA interop.
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <Label>Algorithm</Label>
            <select value={algo} onChange={(e) => setAlgo(e.target.value as AlgoKind)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
              <option>EC</option>
              <option>RSA</option>
            </select>
          </div>
          {algo === "RSA" ? (
            <div>
              <Label>Key size</Label>
              <select value={rsaSize} onChange={(e) => setRsaSize(Number(e.target.value) as RsaSize)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
                <option value={2048}>2048</option>
                <option value={3072}>3072</option>
                <option value={4096}>4096</option>
              </select>
            </div>
          ) : (
            <div>
              <Label>Curve</Label>
              <select value={curve} onChange={(e) => setCurve(e.target.value as EcCurve)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
                <option>P-256</option>
                <option>P-384</option>
                <option>P-521</option>
              </select>
            </div>
          )}
          <Button onClick={generate} disabled={busy}>{busy ? "Generating…" : "Generate"}</Button>
        </div>

        {out && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <Label>Private key (PEM, PKCS#8)</Label>
                <Button size="icon" variant="ghost" onClick={() => copyToClipboard(out.priv)}><Copy /></Button>
              </div>
              <Textarea readOnly value={out.priv} className="min-h-[220px] text-[11px]" />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <Label>Public key (PEM, SPKI)</Label>
                <Button size="icon" variant="ghost" onClick={() => copyToClipboard(out.pub)}><Copy /></Button>
              </div>
              <Textarea readOnly value={out.pub} className="min-h-[220px] text-[11px]" />
            </div>
            <div className="lg:col-span-2">
              <div className="mb-1 flex items-center justify-between">
                <Label>Private key (JWK)</Label>
                <Button size="icon" variant="ghost" onClick={() => copyToClipboard(out.jwk)}><Copy /></Button>
              </div>
              <Textarea readOnly value={out.jwk} className="min-h-[180px] text-[11px]" />
            </div>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
