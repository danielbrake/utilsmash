import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy } from "lucide-react";

type Algo = "PBKDF2" | "HKDF";

function toHex(bytes: Uint8Array): string { return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join(""); }
function toB64(bytes: Uint8Array): string { return btoa(String.fromCharCode(...bytes)); }

export default function Kdf() {
  const [algo, setAlgo] = useState<Algo>("PBKDF2");
  const [password, setPassword] = useState("correct horse battery staple");
  const [salt, setSalt] = useState("salty");
  const [info, setInfo] = useState("app:utilsmash");
  const [iterations, setIterations] = useState(100_000);
  const [bits, setBits] = useState(256);
  const [hash, setHash] = useState<"SHA-256" | "SHA-512">("SHA-256");
  const [outHex, setOutHex] = useState("");
  const [outB64, setOutB64] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const derive = async () => {
    setBusy(true);
    setErr(null);
    try {
      const enc = new TextEncoder();
      if (algo === "PBKDF2") {
        const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
        const buf = await crypto.subtle.deriveBits(
          { name: "PBKDF2", salt: enc.encode(salt), iterations, hash },
          keyMaterial,
          bits,
        );
        const bytes = new Uint8Array(buf);
        setOutHex(toHex(bytes));
        setOutB64(toB64(bytes));
      } else {
        const km = await crypto.subtle.importKey("raw", enc.encode(password), "HKDF", false, ["deriveBits"]);
        const buf = await crypto.subtle.deriveBits(
          { name: "HKDF", salt: enc.encode(salt), info: enc.encode(info), hash },
          km,
          bits,
        );
        const bytes = new Uint8Array(buf);
        setOutHex(toHex(bytes));
        setOutB64(toB64(bytes));
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Derivation failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolShell
      title="Key Derivation (PBKDF2 / HKDF)"
      description="Derive keys via WebCrypto. Don't roll your own crypto — this is a thin convenience over the standard primitives."
      about={
        <>
          <strong>PBKDF2</strong> is for low-entropy inputs (passwords) — high iteration count is what makes it slow
          enough to resist brute force. <strong>HKDF</strong> is for high-entropy inputs (shared secrets, raw keys) —
          fast, but unsafe for passwords. Salt should be random and stored alongside the output; HKDF's <code>info</code>
          separates derivations for different purposes from the same input.
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <Label>Algorithm</Label>
            <select value={algo} onChange={(e) => setAlgo(e.target.value as Algo)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
              <option value="PBKDF2">PBKDF2 (password → key)</option>
              <option value="HKDF">HKDF (high-entropy → key)</option>
            </select>
          </div>
          <div>
            <Label>Hash</Label>
            <select value={hash} onChange={(e) => setHash(e.target.value as typeof hash)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
              <option>SHA-256</option><option>SHA-512</option>
            </select>
          </div>
          <div className="w-32"><Label>Output bits</Label><Input type="number" value={bits} onChange={(e) => setBits(Number(e.target.value) || 256)} className="mt-1" /></div>
          {algo === "PBKDF2" && (
            <div className="w-40"><Label>Iterations</Label><Input type="number" value={iterations} onChange={(e) => setIterations(Number(e.target.value) || 1)} className="mt-1" /></div>
          )}
          <Button onClick={derive} disabled={busy}>{busy ? "Working…" : "Derive"}</Button>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div><Label>{algo === "PBKDF2" ? "Password" : "Input key material"}</Label><Input value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 font-mono-editor" /></div>
          <div><Label>Salt</Label><Input value={salt} onChange={(e) => setSalt(e.target.value)} className="mt-1 font-mono-editor" /></div>
          {algo === "HKDF" && (
            <div className="lg:col-span-2"><Label>Info (HKDF context)</Label><Input value={info} onChange={(e) => setInfo(e.target.value)} className="mt-1 font-mono-editor" /></div>
          )}
        </div>

        {err && <div className="text-sm text-destructive">{err}</div>}
        {outHex && (
          <div className="space-y-2">
            <div>
              <Label>Hex</Label>
              <div className="mt-1 flex gap-2">
                <Textarea readOnly value={outHex} className="flex-1 min-h-[80px] break-all text-xs" />
                <Button size="icon" variant="ghost" onClick={() => copyToClipboard(outHex)}><Copy /></Button>
              </div>
            </div>
            <div>
              <Label>Base64</Label>
              <div className="mt-1 flex gap-2">
                <Textarea readOnly value={outB64} className="flex-1 min-h-[80px] break-all text-xs" />
                <Button size="icon" variant="ghost" onClick={() => copyToClipboard(outB64)}><Copy /></Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
