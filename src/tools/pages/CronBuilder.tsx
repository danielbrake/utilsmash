import { useMemo } from "react";
import cronstrue from "cronstrue";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useUrlState } from "@/lib/urlState";
import { ShareLinkButton } from "@/components/ShareLinkButton";

const PRESETS = [
  { label: "Every minute", expr: "* * * * *" },
  { label: "Every 5 minutes", expr: "*/5 * * * *" },
  { label: "Hourly", expr: "0 * * * *" },
  { label: "Daily 9am", expr: "0 9 * * *" },
  { label: "Weekdays 9am", expr: "0 9 * * 1-5" },
  { label: "Mon 8am", expr: "0 8 * * 1" },
  { label: "1st of month", expr: "0 0 1 * *" },
];

function tryNextRuns(expr: string, count: number): Date[] {
  // Minimal cron evaluator for the standard 5-field syntax (m h dom mon dow).
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) throw new Error("Expected 5 fields (m h dom mon dow)");
  const ranges = [
    [0, 59], [0, 23], [1, 31], [1, 12], [0, 6],
  ] as [number, number][];
  const sets = parts.map((p, idx) => parseField(p, ranges[idx][0], ranges[idx][1]));
  const [mins, hours, doms, mons, dows] = sets;
  const out: Date[] = [];
  let cur = new Date();
  cur.setSeconds(0, 0);
  cur = new Date(cur.getTime() + 60_000);
  for (let safety = 0; safety < 525_600 && out.length < count; safety++) {
    if (
      mins.has(cur.getMinutes()) &&
      hours.has(cur.getHours()) &&
      doms.has(cur.getDate()) &&
      mons.has(cur.getMonth() + 1) &&
      dows.has(cur.getDay())
    ) out.push(new Date(cur));
    cur = new Date(cur.getTime() + 60_000);
  }
  return out;
}

function parseField(s: string, lo: number, hi: number): Set<number> {
  const out = new Set<number>();
  for (const part of s.split(",")) {
    let step = 1;
    let body = part;
    const slash = body.indexOf("/");
    if (slash >= 0) { step = Number(body.slice(slash + 1)); body = body.slice(0, slash); }
    let from = lo, to = hi;
    if (body === "*") { /* all */ }
    else if (body.includes("-")) { const [a, b] = body.split("-").map(Number); from = a; to = b; }
    else { from = to = Number(body); }
    if (!Number.isFinite(from) || !Number.isFinite(to) || !Number.isFinite(step)) throw new Error(`Bad token: ${part}`);
    for (let n = from; n <= to; n += step) out.add(n);
  }
  return out;
}

export default function CronBuilder() {
  const [expr, setExpr] = useUrlState("expr", "0 9 * * 1-5");

  const human = useMemo(() => {
    try { return cronstrue.toString(expr); } catch (e) { return e instanceof Error ? e.message : "Invalid"; }
  }, [expr]);

  const next = useMemo(() => {
    try { return tryNextRuns(expr, 10); } catch (e) { return e instanceof Error ? [`(${e.message})`] : ["error"]; }
  }, [expr]);

  return (
    <ToolShell title="Cron Builder" description="Build a cron expression, read it in plain English, preview upcoming runs." actions={<ShareLinkButton />}>
      <div className="space-y-3">
        <div>
          <Label>Expression</Label>
          <Input value={expr} onChange={(e) => setExpr(e.target.value)} className="mt-1 font-mono-editor text-lg" />
        </div>
        <div className="flex flex-wrap gap-1">
          {PRESETS.map((p) => (
            <Button key={p.expr} size="sm" variant="outline" onClick={() => setExpr(p.expr)}>{p.label}</Button>
          ))}
        </div>
        <div className="rounded-md border bg-card p-3 text-sm">{human}</div>
        <div>
          <Label>Next 10 runs</Label>
          <ul className="mt-1 max-h-64 overflow-auto rounded-md border bg-card p-3 font-mono-editor text-xs">
            {next.map((d, i) => (
              <li key={i}>{typeof d === "string" ? d : d.toLocaleString()}</li>
            ))}
          </ul>
        </div>
      </div>
    </ToolShell>
  );
}
