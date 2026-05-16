import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const BASES = [2, 8, 10, 16] as const;
const NAMES: Record<number, string> = { 2: "Binary", 8: "Octal", 10: "Decimal", 16: "Hex" };

function toBig(s: string, base: number): bigint | null {
  if (!s.trim()) return 0n;
  try {
    const cleaned = s.replace(/^0[bxo]/i, "").replace(/[\s_]/g, "");
    let n = 0n;
    const big = BigInt(base);
    for (const c of cleaned.toLowerCase()) {
      const d = c >= "a" ? c.charCodeAt(0) - 97 + 10 : c.charCodeAt(0) - 48;
      if (d < 0 || d >= base) return null;
      n = n * big + BigInt(d);
    }
    return n;
  } catch {
    return null;
  }
}

export default function NumberBase() {
  const [values, setValues] = useState<Record<number, string>>({ 2: "1010", 8: "12", 10: "10", 16: "a" });

  const set = (base: number, text: string) => {
    const n = toBig(text, base);
    if (n === null) {
      setValues({ ...values, [base]: text });
      return;
    }
    const next: Record<number, string> = {};
    for (const b of BASES) next[b] = n.toString(b);
    next[base] = text;
    setValues(next);
  };

  return (
    <ToolShell title="Number Base Converter" description="Convert between binary, octal, decimal, and hexadecimal (BigInt-safe).">
      <div className="space-y-4">
        {BASES.map((b) => (
          <div key={b}>
            <Label>{NAMES[b]} (base {b})</Label>
            <Input
              value={values[b]}
              onChange={(e) => set(b, e.target.value)}
              className="mt-1 font-mono-editor text-base"
              spellCheck={false}
            />
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
