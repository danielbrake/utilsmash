import { useMemo } from "react";
import { diffLines } from "diff";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDraft } from "@/lib/drafts";

const A = `function greet(name) {
  console.log("Hi, " + name);
}`;
const B = `function greet(name) {
  if (!name) return;
  console.log(\`Hi, \${name}!\`);
}`;

export default function DiffChecker() {
  const [a, setA] = useDraft("diff", "a", A);
  const [b, setB] = useDraft("diff", "b", B);

  const parts = useMemo(() => diffLines(a, b), [a, b]);

  return (
    <ToolShell title="Diff Checker" description="Line-level comparison between two text blocks.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>Original</Label>
          <Textarea value={a} onChange={(e) => setA(e.target.value)} className="mt-1 min-h-[200px]" />
        </div>
        <div>
          <Label>Changed</Label>
          <Textarea value={b} onChange={(e) => setB(e.target.value)} className="mt-1 min-h-[200px]" />
        </div>
      </div>
      <div className="mt-4">
        <Label>Diff</Label>
        <pre className="mt-1 max-h-[40vh] overflow-auto rounded-md border bg-card p-3 font-mono-editor text-xs leading-6">
          {parts.map((p, i) => {
            const cls = p.added
              ? "bg-emerald-500/10 text-emerald-300"
              : p.removed
              ? "bg-red-500/10 text-red-300"
              : "text-muted-foreground";
            const prefix = p.added ? "+" : p.removed ? "-" : " ";
            return p.value.split("\n").map((line, j) => {
              if (j === p.value.split("\n").length - 1 && line === "") return null;
              return (
                <div key={`${i}-${j}`} className={cls}>
                  <span className="select-none pr-2 opacity-50">{prefix}</span>
                  {line}
                </div>
              );
            });
          })}
        </pre>
      </div>
    </ToolShell>
  );
}
