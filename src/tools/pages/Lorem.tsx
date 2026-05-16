import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy, RefreshCw } from "lucide-react";

const WORDS = ("lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum vivamus suscipit fermentum nullam scelerisque auctor maecenas iaculis tortor leo phasellus convallis turpis curabitur urna").split(" ");

function pick(rng: () => number) { return WORDS[Math.floor(rng() * WORDS.length)]; }
function mulberry32(seed: number) { return function () { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function sentence(rng: () => number): string {
  const len = 6 + Math.floor(rng() * 12);
  const words = Array.from({ length: len }, () => pick(rng));
  words[0] = words[0][0].toUpperCase() + words[0].slice(1);
  return words.join(" ") + ".";
}

function paragraph(rng: () => number): string {
  const sentences = 3 + Math.floor(rng() * 4);
  return Array.from({ length: sentences }, () => sentence(rng)).join(" ");
}

export default function Lorem() {
  const [unit, setUnit] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [count, setCount] = useState(3);
  const [startsLorem, setStartsLorem] = useState(true);
  const [tick, setTick] = useState(0);

  const out = useMemo(() => {
    const rng = mulberry32(0xC0DE ^ tick);
    if (unit === "words") {
      const words = Array.from({ length: count }, () => pick(rng));
      if (startsLorem) { words[0] = "Lorem"; if (count > 1) words[1] = "ipsum"; }
      return words.join(" ");
    }
    if (unit === "sentences") {
      const arr = Array.from({ length: count }, () => sentence(rng));
      if (startsLorem) arr[0] = "Lorem ipsum dolor sit amet, " + arr[0].slice(2);
      return arr.join(" ");
    }
    const paras = Array.from({ length: count }, () => paragraph(rng));
    if (startsLorem) paras[0] = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. " + paras[0];
    return paras.join("\n\n");
  }, [unit, count, startsLorem, tick]);

  return (
    <ToolShell
      title="Lorem Ipsum Generator"
      description="Placeholder text for mockups and tests."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw /> Re-roll</Button>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(out)}><Copy /> Copy</Button>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div>
          <Label>Unit</Label>
          <select value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
            <option>paragraphs</option><option>sentences</option><option>words</option>
          </select>
        </div>
        <div className="w-28"><Label>Count</Label><Input type="number" value={count} onChange={(e) => setCount(Math.max(1, Math.min(1000, Number(e.target.value) || 1)))} className="mt-1" /></div>
        <label className="mb-2 inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={startsLorem} onChange={(e) => setStartsLorem(e.target.checked)} /> Start with "Lorem ipsum"</label>
      </div>
      <Textarea value={out} readOnly className="min-h-[420px]" />
    </ToolShell>
  );
}
