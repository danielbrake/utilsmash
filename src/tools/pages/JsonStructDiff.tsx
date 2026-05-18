import { useEffect, useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { useDraft } from "@/lib/drafts";
import { consumeHandoff } from "@/lib/handoff";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface Change { path: string; kind: "added" | "removed" | "changed"; from?: unknown; to?: unknown }

function diffStruct(a: unknown, b: unknown, path = "$"): Change[] {
  if (Object.is(a, b)) return [];
  const out: Change[] = [];
  const aObj = a !== null && typeof a === "object";
  const bObj = b !== null && typeof b === "object";
  if (!aObj || !bObj || Array.isArray(a) !== Array.isArray(b)) {
    out.push({ path, kind: "changed", from: a, to: b });
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i++) {
      if (i >= a.length) out.push({ path: `${path}[${i}]`, kind: "added", to: b[i] });
      else if (i >= b.length) out.push({ path: `${path}[${i}]`, kind: "removed", from: a[i] });
      else out.push(...diffStruct(a[i], b[i], `${path}[${i}]`));
    }
    return out;
  }
  const aMap = a as Record<string, unknown>;
  const bMap = b as Record<string, unknown>;
  for (const k of new Set([...Object.keys(aMap), ...Object.keys(bMap)])) {
    if (!(k in aMap)) out.push({ path: `${path}.${k}`, kind: "added", to: bMap[k] });
    else if (!(k in bMap)) out.push({ path: `${path}.${k}`, kind: "removed", from: aMap[k] });
    else out.push(...diffStruct(aMap[k], bMap[k], `${path}.${k}`));
  }
  return out;
}

const A = `{
  "name": "Ada",
  "age": 30,
  "tags": ["admin", "editor"],
  "address": { "city": "Seattle" }
}`;
const B = `{
  "name": "Ada Lovelace",
  "age": 31,
  "tags": ["admin"],
  "address": { "city": "Seattle", "zip": "98101" }
}`;

const CLS: Record<Change["kind"], string> = {
  added: "text-emerald-300 bg-emerald-500/5",
  removed: "text-red-300 bg-red-500/5",
  changed: "text-amber-300 bg-amber-500/5",
};

export default function JsonStructDiff() {
  const [a, setA] = useDraft("json-diff", "a", A);
  const [b, setB] = useDraft("json-diff", "b", B);

  useEffect(() => {
    const h = consumeHandoff("json-diff");
    if (!h) return;
    if (h.field === "b") setB(h.value);
    else setA(h.value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const result = useMemo(() => {
    try {
      const pa = JSON.parse(a);
      const pb = JSON.parse(b);
      return { changes: diffStruct(pa, pb), error: null as string | null };
    } catch (e) {
      return { changes: [], error: e instanceof Error ? e.message : "Invalid JSON" };
    }
  }, [a, b]);

  return (
    <ToolShell title="JSON Structural Diff" description="Compare two JSON values by path, not as text.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div><Label>A</Label><Textarea value={a} onChange={(e) => setA(e.target.value)} className="mt-1 min-h-[280px]" /></div>
        <div><Label>B</Label><Textarea value={b} onChange={(e) => setB(e.target.value)} className="mt-1 min-h-[280px]" /></div>
      </div>
      <div className="mt-4">
        <Label>Changes ({result.changes.length})</Label>
        {result.error && <div className="mt-1 text-sm text-destructive">{result.error}</div>}
        <div className="mt-1 max-h-[40vh] overflow-auto rounded-md border bg-card">
          {result.changes.length === 0 && !result.error ? (
            <div className="p-3 text-sm text-muted-foreground">No structural differences.</div>
          ) : (
            <ul className="divide-y">
              {result.changes.map((c, i) => (
                <li key={i} className={`flex items-start gap-3 px-3 py-1.5 font-mono-editor text-xs ${CLS[c.kind]}`}>
                  <span className="w-16 shrink-0 uppercase">{c.kind}</span>
                  <span className="flex-1 break-all">{c.path}</span>
                  <span className="max-w-[40ch] truncate">
                    {c.kind === "added" && JSON.stringify(c.to)}
                    {c.kind === "removed" && JSON.stringify(c.from)}
                    {c.kind === "changed" && `${JSON.stringify(c.from)} → ${JSON.stringify(c.to)}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
