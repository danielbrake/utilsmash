import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const IRREGULAR: Record<string, string> = {
  child: "children", man: "men", woman: "women", person: "people",
  mouse: "mice", goose: "geese", tooth: "teeth", foot: "feet",
  ox: "oxen", die: "dice", penny: "pence", quiz: "quizzes",
};
const UNCHANGED = new Set(["sheep", "fish", "deer", "moose", "series", "species", "aircraft", "salmon", "trout"]);

function pluralize(word: string, count = 2): string {
  if (count === 1) return word;
  const lower = word.toLowerCase();
  if (UNCHANGED.has(lower)) return word;
  if (IRREGULAR[lower]) return matchCase(word, IRREGULAR[lower]);
  if (/(s|x|z|ch|sh)$/i.test(word)) return word + "es";
  if (/[^aeiou]y$/i.test(word)) return word.slice(0, -1) + "ies";
  if (/(f|fe)$/i.test(word)) return word.replace(/(f|fe)$/i, "ves");
  if (/(o)$/i.test(word) && !/[aeiou]o$/i.test(word)) return word + "es";
  return word + "s";
}

function singularize(word: string): string {
  const lower = word.toLowerCase();
  for (const [s, p] of Object.entries(IRREGULAR)) if (lower === p) return matchCase(word, s);
  if (UNCHANGED.has(lower)) return word;
  if (/ies$/i.test(word)) return word.slice(0, -3) + "y";
  if (/ves$/i.test(word)) return word.slice(0, -3) + "f";
  if (/(ses|xes|zes|ches|shes)$/i.test(word)) return word.slice(0, -2);
  if (/s$/i.test(word) && !/(ss|us|is)$/i.test(word)) return word.slice(0, -1);
  return word;
}

function matchCase(model: string, target: string) {
  if (model === model.toUpperCase()) return target.toUpperCase();
  if (model[0] === model[0].toUpperCase()) return target[0].toUpperCase() + target.slice(1);
  return target;
}

export default function Pluralize() {
  const [count, setCount] = useState(2);
  const [words, setWords] = useState("child\ndog\nbox\ncity\nleaf\nperson\nsheep\nfish\nquiz");

  const rows = useMemo(() => words.split(/\r?\n/).filter(Boolean).map((w) => ({
    word: w,
    singular: singularize(w),
    plural: pluralize(w),
    countAware: `${count} ${pluralize(w, count)}`,
  })), [words, count]);

  return (
    <ToolShell
      title="Pluralize / Singularize"
      description="English-only heuristics with common irregulars."
      about={
        <>
          Rule-based with a small irregulars table — fine for code identifiers, awkward for edge cases (octopus,
          datum, criterion, mongoose). For correctness on arbitrary English, plug in the <code>pluralize</code> npm
          package. Other languages need locale-specific inflection libraries.
        </>
      }
    >
      <div className="mb-3 flex items-end gap-3">
        <div className="w-24"><Label>Count</Label><Input type="number" value={count} onChange={(e) => setCount(Number(e.target.value) || 0)} className="mt-1" /></div>
        <span className="mb-2 text-xs text-muted-foreground">{rows.length} words</span>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_2fr]">
        <div>
          <Label>Words (one per line)</Label>
          <Textarea value={words} onChange={(e) => setWords(e.target.value)} className="mt-1 min-h-[360px]" />
        </div>
        <div>
          <Label>Forms</Label>
          <div className="mt-1 overflow-auto rounded-md border bg-card">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr><th className="px-3 py-2 text-left">Input</th><th className="px-3 py-2 text-left">Singular</th><th className="px-3 py-2 text-left">Plural</th><th className="px-3 py-2 text-left">Count-aware</th></tr>
              </thead>
              <tbody className="font-mono-editor">
                {rows.map((r, i) => (
                  <tr key={i} className="border-t"><td className="px-3 py-1.5">{r.word}</td><td className="px-3 py-1.5">{r.singular}</td><td className="px-3 py-1.5">{r.plural}</td><td className="px-3 py-1.5">{r.countAware}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
