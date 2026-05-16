import { useEffect, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Decode(s: string): Uint8Array {
  const clean = s.toUpperCase().replace(/=+$/g, "").replace(/[^A-Z2-7]/g, "");
  const bytes: number[] = [];
  let buf = 0, bits = 0;
  for (const c of clean) {
    const v = BASE32.indexOf(c);
    if (v < 0) continue;
    buf = (buf << 5) | v;
    bits += 5;
    if (bits >= 8) {
      bytes.push((buf >> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(bytes);
}

async function hotp(keyBytes: Uint8Array, counter: bigint, digits: number, hash: string): Promise<string> {
  const buf = new ArrayBuffer(8);
  new DataView(buf).setBigUint64(0, counter, false);
  const key = await crypto.subtle.importKey("raw", keyBytes as BufferSource, { name: "HMAC", hash }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, buf));
  const offset = sig[sig.length - 1] & 0x0f;
  const code = ((sig[offset] & 0x7f) << 24) | ((sig[offset + 1] & 0xff) << 16) | ((sig[offset + 2] & 0xff) << 8) | (sig[offset + 3] & 0xff);
  return (code % 10 ** digits).toString().padStart(digits, "0");
}

export default function Totp() {
  const [secret, setSecret] = useState("JBSWY3DPEHPK3PXP"); // "Hello!\xDE\xAD\xBE\xEF" classic
  const [digits, setDigits] = useState(6);
  const [period, setPeriod] = useState(30);
  const [hash, setHash] = useState<"SHA-1" | "SHA-256" | "SHA-512">("SHA-1");
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(period);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const tick = async () => {
      try {
        setErr(null);
        const now = Math.floor(Date.now() / 1000);
        const counter = BigInt(Math.floor(now / period));
        const key = base32Decode(secret);
        if (key.length === 0) { setCode(""); setSecondsLeft(period); return; }
        const c = await hotp(key, counter, digits, hash);
        if (!cancelled) {
          setCode(c);
          setSecondsLeft(period - (now % period));
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "Failed");
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => { cancelled = true; clearInterval(id); };
  }, [secret, digits, period, hash]);

  return (
    <ToolShell
      title="TOTP / HOTP"
      description="One-time codes from a base32 secret. Same algorithm Google Authenticator uses."
      about={
        <>
          TOTP (RFC 6238) = HOTP (RFC 4226) with the counter set to <code>floor(now / period)</code>. Default period
          is 30s with SHA-1; some sites use SHA-256 or longer periods. Your system clock must be roughly in sync with
          the server — drift &gt; one period invalidates the code.
        </>
      }
    >
      <div className="mx-auto max-w-xl space-y-4">
        <div>
          <Label>Base32 secret</Label>
          <Input value={secret} onChange={(e) => setSecret(e.target.value)} className="mt-1 font-mono-editor" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div><Label>Digits</Label><Input type="number" value={digits} onChange={(e) => setDigits(Math.max(4, Math.min(10, Number(e.target.value) || 6)))} className="mt-1" /></div>
          <div><Label>Period (s)</Label><Input type="number" value={period} onChange={(e) => setPeriod(Math.max(15, Math.min(120, Number(e.target.value) || 30)))} className="mt-1" /></div>
          <div>
            <Label>Hash</Label>
            <select value={hash} onChange={(e) => setHash(e.target.value as typeof hash)} className="mt-1 block h-9 w-full rounded-md border bg-background px-2 text-sm">
              <option>SHA-1</option><option>SHA-256</option><option>SHA-512</option>
            </select>
          </div>
        </div>
        {err && <div className="text-sm text-destructive">{err}</div>}
        <div className="rounded-md border bg-card p-6 text-center">
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Code</div>
          <div className="mt-1 font-mono-editor text-5xl tracking-widest">{code || "—"}</div>
          <div className="mt-3 h-1 w-full overflow-hidden rounded bg-muted">
            <div className="h-full bg-primary transition-all" style={{ width: `${(secondsLeft / period) * 100}%` }} />
          </div>
          <div className="mt-1 text-xs text-muted-foreground">{secondsLeft}s remaining</div>
        </div>
      </div>
    </ToolShell>
  );
}
