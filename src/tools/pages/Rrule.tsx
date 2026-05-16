import { useMemo, useState } from "react";
import { rrulestr } from "rrule";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const SAMPLE = `DTSTART:20260101T090000Z
RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=10`;

export default function Rrule() {
  const [text, setText] = useState(SAMPLE);

  const result = useMemo(() => {
    try {
      const rule = rrulestr(text, { forceset: true });
      const text2 = rule.toString();
      const occurrences = rule.all((_, i) => i < 20).map((d) => d.toISOString());
      return { ok: true as const, text2, occurrences };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Parse error" };
    }
  }, [text]);

  return (
    <ToolShell title="RRULE Preview" description="Parse iCalendar RRULE strings and preview their occurrences.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>RRULE input (DTSTART + RRULE on separate lines)</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[260px] font-mono-editor" />
        </div>
        <div>
          <Label>First 20 occurrences</Label>
          {result.ok ? (
            <pre className="mt-1 max-h-[40vh] overflow-auto rounded-md border bg-card p-3 font-mono-editor text-xs">
              {result.occurrences.length === 0 ? "(none)" : result.occurrences.join("\n")}
            </pre>
          ) : (
            <div className="mt-1 text-sm text-destructive">{result.error}</div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
