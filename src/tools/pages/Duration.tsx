import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function humanize(ms: number): string[] {
  const sign = ms < 0 ? -1 : 1;
  let s = Math.abs(Math.floor(ms / 1000));
  const days = Math.floor(s / 86400); s -= days * 86400;
  const hours = Math.floor(s / 3600); s -= hours * 3600;
  const mins = Math.floor(s / 60); s -= mins * 60;
  const secs = s;
  const parts: string[] = [];
  if (days) parts.push(`${days} day${days === 1 ? "" : "s"}`);
  if (hours) parts.push(`${hours} hour${hours === 1 ? "" : "s"}`);
  if (mins) parts.push(`${mins} minute${mins === 1 ? "" : "s"}`);
  parts.push(`${secs} second${secs === 1 ? "" : "s"}`);
  return [(sign < 0 ? "-" : "") + parts.join(", ")];
}

function nowLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export default function Duration() {
  const [a, setA] = useState(nowLocal());
  const [b, setB] = useState(() => {
    const d = new Date(Date.now() + 3 * 86400_000 + 4 * 3600_000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });

  const result = useMemo(() => {
    const ta = new Date(a).getTime();
    const tb = new Date(b).getTime();
    if (isNaN(ta) || isNaN(tb)) return null;
    const diff = tb - ta;
    return {
      diff,
      human: humanize(diff),
      ms: diff,
      s: diff / 1000,
      m: diff / 60_000,
      h: diff / 3_600_000,
      d: diff / 86_400_000,
      w: diff / (7 * 86_400_000),
    };
  }, [a, b]);

  return (
    <ToolShell title="Duration Calculator" description="Compute the time between two moments — and what a duration looks like.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>From</Label>
          <Input type="datetime-local" value={a} onChange={(e) => setA(e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label>To</Label>
          <Input type="datetime-local" value={b} onChange={(e) => setB(e.target.value)} className="mt-1" />
        </div>
      </div>
      {result && (
        <div className="mt-4 space-y-3">
          <div className="rounded-md border bg-card p-3 text-lg">
            {result.human}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {[
              ["ms", result.ms],
              ["s", result.s],
              ["min", result.m],
              ["hour", result.h],
              ["day", result.d],
              ["week", result.w],
            ].map(([k, v]) => (
              <div key={k as string} className="rounded border bg-card p-2 text-center">
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{k}</div>
                <div className="font-mono-editor text-sm">{Number(v).toLocaleString(undefined, { maximumFractionDigits: 3 })}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolShell>
  );
}
