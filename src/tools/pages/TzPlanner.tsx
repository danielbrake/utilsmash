import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";

interface Person { id: string; name: string; tz: string; workStart: number; workEnd: number }

const POPULAR = ["America/Los_Angeles", "America/Denver", "America/Chicago", "America/New_York", "America/Sao_Paulo", "Europe/London", "Europe/Berlin", "Europe/Athens", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney", "Pacific/Auckland"];

const HOURS = Array.from({ length: 24 }, (_, i) => i);

function utcHourFor(tz: string, hourLocal: number): number {
  // Use an arbitrary reference date.
  const ref = new Date(Date.UTC(2026, 5, 15, 12, 0, 0));
  const partsLocal = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "2-digit", hour12: false }).formatToParts(ref);
  const localHourAtUtc12 = Number(partsLocal.find((p) => p.type === "hour")?.value ?? 0);
  const offset = (localHourAtUtc12 - 12 + 24) % 24; // how many hours ahead of UTC
  return (hourLocal - offset + 24) % 24;
}

function hourInTzForUtc(tz: string, utcHour: number): number {
  // Inverse — what's the local hour in tz when UTC is at `utcHour`?
  const ref = new Date(Date.UTC(2026, 5, 15, 12, 0, 0));
  const partsLocal = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "2-digit", hour12: false }).formatToParts(ref);
  const localHourAtUtc12 = Number(partsLocal.find((p) => p.type === "hour")?.value ?? 0);
  const offset = (localHourAtUtc12 - 12 + 24) % 24;
  return (utcHour + offset) % 24;
}

export default function TzPlanner() {
  const [people, setPeople] = useState<Person[]>([
    { id: crypto.randomUUID(), name: "You", tz: Intl.DateTimeFormat().resolvedOptions().timeZone, workStart: 9, workEnd: 17 },
    { id: crypto.randomUUID(), name: "London", tz: "Europe/London", workStart: 9, workEnd: 17 },
    { id: crypto.randomUUID(), name: "Tokyo", tz: "Asia/Tokyo", workStart: 9, workEnd: 17 },
  ]);

  const overlap = useMemo(() => {
    // For each UTC hour, count how many people are within their working hours.
    return HOURS.map((utcH) => {
      let count = 0;
      for (const p of people) {
        const local = hourInTzForUtc(p.tz, utcH);
        if (local >= p.workStart && local < p.workEnd) count++;
      }
      return count;
    });
  }, [people]);

  const update = (id: string, patch: Partial<Person>) => setPeople((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const add = () => setPeople((ps) => [...ps, { id: crypto.randomUUID(), name: "Person", tz: "UTC", workStart: 9, workEnd: 17 }]);
  const remove = (id: string) => setPeople((ps) => ps.filter((p) => p.id !== id));

  const maxOverlap = Math.max(1, ...overlap);

  return (
    <ToolShell title="Time Zone Meeting Planner" description="Find overlapping work hours across people in different time zones.">
      <div className="space-y-3">
        <div className="space-y-2">
          {people.map((p) => (
            <div key={p.id} className="grid grid-cols-[1fr_1fr_80px_80px_36px] items-end gap-2">
              <div><Label>Name</Label><Input value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} className="mt-1" /></div>
              <div>
                <Label>Time zone</Label>
                <Input
                  value={p.tz}
                  onChange={(e) => update(p.id, { tz: e.target.value })}
                  list="tz-list"
                  className="mt-1 font-mono-editor"
                />
              </div>
              <div><Label>Start</Label><Input type="number" min={0} max={23} value={p.workStart} onChange={(e) => update(p.id, { workStart: Number(e.target.value) || 0 })} className="mt-1" /></div>
              <div><Label>End</Label><Input type="number" min={1} max={24} value={p.workEnd} onChange={(e) => update(p.id, { workEnd: Number(e.target.value) || 0 })} className="mt-1" /></div>
              <Button size="icon" variant="ghost" onClick={() => remove(p.id)}><Trash2 /></Button>
            </div>
          ))}
          <Button size="sm" variant="outline" onClick={add}><Plus /> Add</Button>
          <datalist id="tz-list">
            {POPULAR.map((z) => <option key={z} value={z} />)}
          </datalist>
        </div>

        <div className="overflow-auto rounded-md border bg-card">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="bg-muted/40 px-2 py-2 text-left text-[10px] uppercase text-muted-foreground">Local hour</th>
                {HOURS.map((h) => (
                  <th key={h} className="border-l bg-muted/40 px-1 py-2 text-center text-[10px] text-muted-foreground">{h.toString().padStart(2, "0")}</th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono-editor">
              {people.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="bg-muted/30 px-2 py-1 text-muted-foreground">{p.name}</td>
                  {HOURS.map((utcH) => {
                    const local = hourInTzForUtc(p.tz, utcH);
                    const work = local >= p.workStart && local < p.workEnd;
                    return (
                      <td key={utcH} className={`border-l px-1 py-1 text-center ${work ? "bg-emerald-500/15 text-emerald-300" : ""}`}>
                        {local.toString().padStart(2, "0")}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="border-t">
                <td className="bg-muted/30 px-2 py-1 text-[10px] uppercase text-muted-foreground">Overlap</td>
                {overlap.map((c, i) => (
                  <td key={i} className="border-l px-1 py-1 text-center text-xs" style={{ background: `hsl(150, 70%, ${10 + (c / maxOverlap) * 35}%)` }}>
                    {c}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">Hours along the top are UTC. Cell values are each person's local hour at that UTC time. Green = within their working window.</p>
        <p className="text-xs text-muted-foreground">
          Computes UTC offsets at a fixed reference date — DST changes near the boundary will be off by an hour.
        </p>
      </div>
      <span className="hidden">{utcHourFor("UTC", 0)}</span>
    </ToolShell>
  );
}
