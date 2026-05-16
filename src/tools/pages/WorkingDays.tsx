import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

function todayIso(): string { return new Date().toISOString().slice(0, 10); }
function plus(days: number): string { return new Date(Date.now() + days * 86400_000).toISOString().slice(0, 10); }

function parseHolidays(text: string): Set<string> {
  const out = new Set<string>();
  for (const raw of text.split(/\r?\n/)) {
    const t = raw.trim();
    if (!t || t.startsWith("#")) continue;
    const m = t.match(/^\d{4}-\d{2}-\d{2}/);
    if (m) out.add(m[0]);
  }
  return out;
}

function countWorkdays(from: string, to: string, holidays: Set<string>, weekends: Set<number>): { days: number; weekendDays: number; holidayDays: number; total: number } {
  const a = new Date(from + "T00:00:00");
  const b = new Date(to + "T00:00:00");
  if (isNaN(a.getTime()) || isNaN(b.getTime())) return { days: 0, weekendDays: 0, holidayDays: 0, total: 0 };
  const dir = a <= b ? 1 : -1;
  let days = 0, weekendDays = 0, holidayDays = 0, total = 0;
  const cur = new Date(a);
  while ((dir === 1 && cur <= b) || (dir === -1 && cur >= b)) {
    total++;
    const dow = cur.getDay();
    const iso = cur.toISOString().slice(0, 10);
    if (weekends.has(dow)) weekendDays++;
    else if (holidays.has(iso)) holidayDays++;
    else days++;
    cur.setDate(cur.getDate() + dir);
  }
  return { days: days * dir, weekendDays, holidayDays, total: total * dir };
}

const SAMPLE_HOLIDAYS = `# YYYY-MM-DD per line
2026-01-01  # New Year
2026-07-04  # Independence Day
2026-12-25  # Christmas`;

export default function WorkingDays() {
  const [from, setFrom] = useState(todayIso());
  const [to, setTo] = useState(plus(30));
  const [holText, setHolText] = useState(SAMPLE_HOLIDAYS);
  const [satOff, setSatOff] = useState(true);
  const [sunOff, setSunOff] = useState(true);

  const result = useMemo(() => {
    const weekends = new Set<number>();
    if (satOff) weekends.add(6);
    if (sunOff) weekends.add(0);
    return countWorkdays(from, to, parseHolidays(holText), weekends);
  }, [from, to, holText, satOff, sunOff]);

  return (
    <ToolShell title="Working-Days Calculator" description="Diff two dates skipping weekends and a custom holiday list.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>From</Label><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1" /></div>
            <div><Label>To</Label><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1" /></div>
          </div>
          <div className="flex gap-3 text-sm">
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={satOff} onChange={(e) => setSatOff(e.target.checked)} /> Saturday off</label>
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={sunOff} onChange={(e) => setSunOff(e.target.checked)} /> Sunday off</label>
          </div>
          <div>
            <Label>Holidays (YYYY-MM-DD per line)</Label>
            <Textarea value={holText} onChange={(e) => setHolText(e.target.value)} className="mt-1 min-h-[220px]" />
          </div>
        </div>
        <div className="space-y-3">
          <div className="rounded-md border bg-card p-4">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Working days</div>
            <div className="mt-1 text-4xl font-bold">{result.days}</div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded border bg-card p-3"><div className="text-[10px] uppercase text-muted-foreground">Calendar days</div><div className="font-mono-editor text-lg">{result.total}</div></div>
            <div className="rounded border bg-card p-3"><div className="text-[10px] uppercase text-muted-foreground">Weekend days</div><div className="font-mono-editor text-lg">{result.weekendDays}</div></div>
            <div className="rounded border bg-card p-3"><div className="text-[10px] uppercase text-muted-foreground">Holidays</div><div className="font-mono-editor text-lg">{result.holidayDays}</div></div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
