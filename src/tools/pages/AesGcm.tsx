import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const ITERATIONS = 200_000;

async function keyFromPassword(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const km = await crypto.subtle.importKey("raw", new TextEncoder().encode(password) as BufferSource, "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: ITERATIONS, hash: "SHA-256" },
    km,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

function toB64(bytes: Uint8Array): string { return btoa(String.fromCharCode(...bytes)); }
function fromB64(s: string): Uint8Array { return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); }

export default function AesGcm() {
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [password, setPassword] = useState("super-secret");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const run = async () => {
    setErr(null);
    setOutput("");
    try {
      if (mode === "encrypt") {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await keyFromPassword(password, salt);
        const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv as BufferSource }, key, new TextEncoder().encode(input) as BufferSource));
        // Bundle: salt || iv || ct, base64.
        const packed = new Uint8Array(salt.length + iv.length + ct.length);
        packed.set(salt, 0);
        packed.set(iv, salt.length);
        packed.set(ct, salt.length + iv.length);
        setOutput(toB64(packed));
      } else {
        const packed = fromB64(input.trim());
        if (packed.length < 16 + 12 + 16) throw new Error("Ciphertext too short");
        const salt = packed.slice(0, 16);
        const iv = packed.slice(16, 28);
        const ct = packed.slice(28);
        const key = await keyFromPassword(password, salt);
        const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: iv as BufferSource }, key, ct as BufferSource);
        setOutput(new TextDecoder().decode(pt));
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    }
  };

  return (
    <ToolShell
      title="AES-GCM (password-based)"
      description="Encrypt and decrypt text with a passphrase. PBKDF2 (200k iters) → AES-256-GCM. Ciphertext is base64(salt || iv || ct)."
      about={<>This is convenient but slow. For real applications, prefer high-entropy keys + HKDF over passphrases + PBKDF2.</>}
    >
      <div className="space-y-3">
        <div className="flex gap-2">
          <Button size="sm" variant={mode === "encrypt" ? "default" : "outline"} onClick={() => setMode("encrypt")}>Encrypt</Button>
          <Button size="sm" variant={mode === "decrypt" ? "default" : "outline"} onClick={() => setMode("decrypt")}>Decrypt</Button>
        </div>
        <div>
          <Label>Passphrase</Label>
          <Input value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 font-mono-editor" />
        </div>
        <div>
          <Label>{mode === "encrypt" ? "Plaintext" : "Base64 ciphertext"}</Label>
          <Textarea value={input} onChange={(e) => setInput(e.target.value)} className="mt-1 min-h-[180px]" />
        </div>
        <Button onClick={run}>{mode === "encrypt" ? "Encrypt" : "Decrypt"}</Button>
        {err && <div className="text-sm text-destructive">{err}</div>}
        {output && (
          <div>
            <Label>{mode === "encrypt" ? "Base64 ciphertext" : "Plaintext"}</Label>
            <Textarea value={output} readOnly className="mt-1 min-h-[180px] break-all" />
          </div>
        )}
      </div>
    </ToolShell>
  );
}
