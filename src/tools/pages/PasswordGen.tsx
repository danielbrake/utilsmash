import { useEffect, useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy, RefreshCw } from "lucide-react";

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";
const SYM = "!@#$%^&*()-_=+[]{};:,.<>/?~";

// Short EFF-style wordlist for passphrases.
const WORDS = [
  "amber","anchor","apple","arrow","atlas","aurora","badge","bagel","banjo","beacon",
  "berry","bison","blaze","bloom","brick","bridge","cabin","candle","canvas","carbon",
  "cargo","cedar","chase","cinder","cipher","citrus","clay","clover","comet","compass",
  "coral","cosmos","crown","crystal","dagger","dahlia","dawn","delta","dewdrop","diamond",
  "dolphin","dragon","dune","echo","ember","emerald","falcon","feather","flint","flora",
  "forest","frost","galaxy","garnet","ginger","glacier","granite","harbor","helix","heron",
  "hickory","horizon","indigo","ivory","jasper","jetty","juniper","kettle","koala","lagoon",
  "lantern","laurel","ledger","linen","lotus","magnet","mango","maple","marble","meadow",
  "mesa","mica","mint","mosaic","nebula","nimbus","oasis","ocean","onyx","opal",
  "orbit","orchid","otter","oxide","panda","pebble","penguin","pewter","piano","pioneer",
  "plume","prism","quartz","quill","radish","raven","reef","relay","ribbon","ridge",
  "river","rocket","rose","ruby","saffron","sage","sapphire","scarlet","shadow","shore",
  "silk","silver","slate","spire","spruce","stellar","sterling","stone","summit","surf",
  "swallow","tangerine","tassel","tempo","thistle","thunder","tiger","topaz","torch","totem",
  "trail","trellis","tundra","umber","valley","velvet","violet","vortex","walnut","willow",
  "wisp","yarrow","zenith","zephyr",
];

function rngPick<T>(arr: T[] | string): T | string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  const i = buf[0] % arr.length;
  return typeof arr === "string" ? arr[i] : arr[i];
}

function entropyBits(pool: number, length: number): number {
  if (pool <= 1 || length <= 0) return 0;
  return Math.round(length * Math.log2(pool) * 10) / 10;
}

function classify(bits: number) {
  if (bits < 28) return { label: "very weak", cls: "text-red-400" };
  if (bits < 36) return { label: "weak", cls: "text-orange-300" };
  if (bits < 60) return { label: "reasonable", cls: "text-amber-300" };
  if (bits < 128) return { label: "strong", cls: "text-emerald-300" };
  return { label: "overkill", cls: "text-emerald-200" };
}

export default function PasswordGen() {
  const [mode, setMode] = useState<"password" | "passphrase">("password");

  const [length, setLength] = useState(20);
  const [lower, setLower] = useState(true);
  const [upper, setUpper] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);

  const [words, setWords] = useState(5);
  const [sep, setSep] = useState("-");
  const [capitalize, setCapitalize] = useState(true);
  const [withNumber, setWithNumber] = useState(true);

  const [value, setValue] = useState("");

  const charset = useMemo(() => {
    let s = "";
    if (lower) s += LOWER;
    if (upper) s += UPPER;
    if (digits) s += DIGITS;
    if (symbols) s += SYM;
    return s;
  }, [lower, upper, digits, symbols]);

  const gen = () => {
    if (mode === "password") {
      if (!charset) { setValue(""); return; }
      let s = "";
      const buf = new Uint32Array(length);
      crypto.getRandomValues(buf);
      for (let i = 0; i < length; i++) s += charset[buf[i] % charset.length];
      setValue(s);
    } else {
      const parts: string[] = [];
      for (let i = 0; i < words; i++) {
        let w = rngPick(WORDS) as string;
        if (capitalize) w = w[0].toUpperCase() + w.slice(1);
        parts.push(w);
      }
      let pass = parts.join(sep);
      if (withNumber) {
        const buf = new Uint32Array(1); crypto.getRandomValues(buf);
        pass += sep + (buf[0] % 100);
      }
      setValue(pass);
    }
  };

  useEffect(gen, [mode, length, lower, upper, digits, symbols, words, sep, capitalize, withNumber]);

  const bits = mode === "password"
    ? entropyBits(charset.length, length)
    : entropyBits(WORDS.length, words) + (withNumber ? entropyBits(100, 1) : 0);
  const strength = classify(bits);

  return (
    <ToolShell
      title="Password / Passphrase Generator"
      description="Cryptographically random passwords and EFF-style passphrases, with entropy estimate."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={gen}><RefreshCw /> Regenerate</Button>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(value)}><Copy /> Copy</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-2">
          <Button size="sm" variant={mode === "password" ? "default" : "outline"} onClick={() => setMode("password")}>Password</Button>
          <Button size="sm" variant={mode === "passphrase" ? "default" : "outline"} onClick={() => setMode("passphrase")}>Passphrase</Button>
        </div>

        <div className="rounded-md border bg-card p-4">
          <div className="font-mono-editor text-2xl break-all">{value || "—"}</div>
          <div className={`mt-2 text-sm ${strength.cls}`}>
            ~{bits} bits of entropy · {strength.label}
          </div>
        </div>

        {mode === "password" ? (
          <div className="space-y-3">
            <div>
              <Label>Length: {length}</Label>
              <input type="range" min={6} max={64} value={length} onChange={(e) => setLength(Number(e.target.value))} className="mt-1 w-full" />
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> a-z</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> A-Z</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={digits} onChange={(e) => setDigits(e.target.checked)} /> 0-9</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} /> symbols</label>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <Label>Words</Label>
              <Input type="number" value={words} onChange={(e) => setWords(Math.max(2, Math.min(12, Number(e.target.value) || 0)))} className="mt-1" />
            </div>
            <div>
              <Label>Separator</Label>
              <Input value={sep} onChange={(e) => setSep(e.target.value)} className="mt-1" />
            </div>
            <label className="mt-5 inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={capitalize} onChange={(e) => setCapitalize(e.target.checked)} /> Capitalize
            </label>
            <label className="mt-5 inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={withNumber} onChange={(e) => setWithNumber(e.target.checked)} /> Trailing number
            </label>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
