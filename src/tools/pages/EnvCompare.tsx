import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDraft } from "@/lib/drafts";

const A = `DATABASE_URL=postgres://localhost/dev
API_KEY=dev-1234
LOG_LEVEL=debug
FEATURE_X=on`;
const B = `DATABASE_URL=postgres://prod-db/main
API_KEY=prod-9999
LOG_LEVEL=warn
FEATURE_Y=on`;

function parse(text: string): Map<string, string> {
  const m = new Map<string, string>();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 0) continue;
    m.set(line.slice(0, eq).trim(), line.slice(eq + 1).trim());
  }
  return m;
}

export default function EnvCompare() {
  const [a, setA] = useDraft("env-compare", "a", A);
  const [b, setB] = useDraft("env-compare", "b", B);

  const diff = useMemo(() => {
    const ma = parse(a), mb = parse(b);
    const keys = new Set([...ma.keys(), ...mb.keys()]);
    const rows: { key: string; a?: string; b?: string; status: "same" | "diff" | "onlyA" | "onlyB" }[] = [];
    for (const k of [...keys].sort()) {
      const va = ma.get(k), vb = mb.get(k);
      const status = va === undefined ? "onlyB" : vb === undefined ? "onlyA" : va === vb ? "same" : "diff";
      rows.push({ key: k, a: va, b: vb, status });
    }
    return rows;
  }, [a, b]);

  const counts = diff.reduce(
    (acc, r) => ((acc[r.status]++, acc)),
    { same: 0, diff: 0, onlyA: 0, onlyB: 0 } as Record<string, number>
  );

  return (
    <ToolShell title="Env Config Comparer" description="Compare two .env files key-by-key.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>File A</Label>
          <Textarea value={a} onChange={(e) => setA(e.target.value)} className="mt-1 min-h-[200px]" />
        </div>
        <div>
          <Label>File B</Label>
          <Textarea value={b} onChange={(e) => setB(e.target.value)} className="mt-1 min-h-[200px]" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded border px-2 py-1">same: {counts.same}</span>
        <span className="rounded border px-2 py-1 text-amber-300">diff: {counts.diff}</span>
        <span className="rounded border px-2 py-1 text-sky-300">only A: {counts.onlyA}</span>
        <span className="rounded border px-2 py-1 text-violet-300">only B: {counts.onlyB}</span>
      </div>

      <div className="mt-3 overflow-auto rounded-md border bg-card">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-left">Key</th>
              <th className="px-3 py-2 text-left">A</th>
              <th className="px-3 py-2 text-left">B</th>
              <th className="px-3 py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="font-mono-editor">
            {diff.map((r) => {
              const cls =
                r.status === "diff" ? "bg-amber-500/5" :
                r.status === "onlyA" ? "bg-sky-500/5" :
                r.status === "onlyB" ? "bg-violet-500/5" : "";
              return (
                <tr key={r.key} className={`border-t ${cls}`}>
                  <td className="px-3 py-1.5">{r.key}</td>
                  <td className="px-3 py-1.5">{r.a ?? <span className="text-muted-foreground">—</span>}</td>
                  <td className="px-3 py-1.5">{r.b ?? <span className="text-muted-foreground">—</span>}</td>
                  <td className="px-3 py-1.5 text-xs uppercase">{r.status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </ToolShell>
  );
}
