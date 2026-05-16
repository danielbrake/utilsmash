import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useUrlState } from "@/lib/urlState";
import { ShareLinkButton } from "@/components/ShareLinkButton";
import { Copy } from "lucide-react";

const DAYS: Record<string, string> = {
  sun: "0", sunday: "0", mon: "1", monday: "1", tue: "2", tues: "2", tuesday: "2",
  wed: "3", weds: "3", wednesday: "3", thu: "4", thur: "4", thurs: "4", thursday: "4",
  fri: "5", friday: "5", sat: "6", saturday: "6",
  weekday: "1-5", weekdays: "1-5", weekend: "0,6", weekends: "0,6",
};

const MONTHS: Record<string, string> = {
  jan: "1", january: "1", feb: "2", february: "2", mar: "3", march: "3",
  apr: "4", april: "4", may: "5", jun: "6", june: "6", jul: "7", july: "7",
  aug: "8", august: "8", sep: "9", sept: "9", september: "9",
  oct: "10", october: "10", nov: "11", november: "11", dec: "12", december: "12",
};

interface Cron { m: string; h: string; dom: string; mon: string; dow: string }

function parseTime(s: string): { h: number; m: number } | null {
  const m1 = s.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!m1) return null;
  let h = Number(m1[1]);
  const min = Number(m1[2] ?? "0");
  const ampm = m1[3]?.toLowerCase();
  if (ampm === "pm" && h < 12) h += 12;
  if (ampm === "am" && h === 12) h = 0;
  if (h > 23 || min > 59) return null;
  return { h, m: min };
}

function translate(input: string): { cron: Cron | null; reason: string } {
  const txt = input.trim().toLowerCase();
  if (!txt) return { cron: null, reason: "Enter a phrase like 'every weekday at 9am'." };
  const cron: Cron = { m: "*", h: "*", dom: "*", mon: "*", dow: "*" };

  // "every minute"
  if (/^every minute$/.test(txt)) return { cron, reason: "every minute" };

  // "every N minutes/hours"
  let m: RegExpMatchArray | null;
  if ((m = txt.match(/^every (\d+) minutes?$/))) {
    cron.m = `*/${m[1]}`;
    return { cron, reason: `every ${m[1]} minutes` };
  }
  if ((m = txt.match(/^every (\d+) hours?$/))) {
    cron.m = "0";
    cron.h = `*/${m[1]}`;
    return { cron, reason: `every ${m[1]} hours, on the hour` };
  }
  if ((m = txt.match(/^hourly$/))) { cron.m = "0"; return { cron, reason: "top of every hour" }; }
  if ((m = txt.match(/^daily$/))) { cron.m = "0"; cron.h = "0"; return { cron, reason: "every day at midnight" }; }

  // common day words / time
  const timeMatch = txt.match(/at (\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/);
  if (timeMatch) {
    const t = parseTime(timeMatch[1]);
    if (t) { cron.m = String(t.m); cron.h = String(t.h); }
  }

  // day-of-week
  const dowWord = Object.keys(DAYS).find((w) => new RegExp(`\\b${w}\\b`).test(txt));
  if (dowWord) cron.dow = DAYS[dowWord];

  // "on the Nth"
  const dom = txt.match(/on the (\d{1,2})/);
  if (dom) cron.dom = dom[1];
  else if (/first of (each|every) month/.test(txt)) cron.dom = "1";

  // month
  const monWord = Object.keys(MONTHS).find((w) => new RegExp(`\\b${w}\\b`).test(txt));
  if (monWord) cron.mon = MONTHS[monWord];

  // anything matched?
  if (cron.m === "*" && cron.h === "*" && cron.dom === "*" && cron.mon === "*" && cron.dow === "*") {
    return { cron: null, reason: "Couldn't parse. Try wording like 'every weekday at 9am' or 'on the 15th at 3pm'." };
  }
  if (cron.m === "*" && cron.h !== "*") cron.m = "0";
  return { cron, reason: "parsed" };
}

const EXAMPLES = [
  "every minute",
  "every 5 minutes",
  "every weekday at 9am",
  "every monday at 8:30am",
  "daily",
  "hourly",
  "on the 1st at noon",
  "every friday at 5pm",
];

export default function CronNl() {
  const [text, setText] = useUrlState("q", "every weekday at 9am");

  const result = useMemo(() => translate(text), [text]);
  const expr = result.cron ? `${result.cron.m} ${result.cron.h} ${result.cron.dom} ${result.cron.mon} ${result.cron.dow}` : "";

  return (
    <ToolShell
      title="Cron From Plain English"
      description="Convert phrases like 'every weekday at 9am' into a cron expression. Heuristic, not exhaustive."
      actions={
        <>
          {expr && <Button size="sm" variant="outline" onClick={() => copyToClipboard(expr)}><Copy /> Copy cron</Button>}
          <ShareLinkButton />
        </>
      }
    >
      <div className="space-y-3">
        <div>
          <Label>Phrase</Label>
          <Input value={text} onChange={(e) => setText(e.target.value)} className="mt-1 text-lg" />
        </div>
        <div className="flex flex-wrap gap-1">
          {EXAMPLES.map((ex) => (
            <button key={ex} onClick={() => setText(ex)} className="rounded border px-2 py-0.5 text-xs hover:bg-accent">{ex}</button>
          ))}
        </div>
        <div className="rounded-md border bg-card p-4">
          {expr ? (
            <>
              <div className="font-mono-editor text-2xl">{expr}</div>
              <div className="mt-1 text-xs text-muted-foreground">{result.reason}</div>
            </>
          ) : (
            <div className="text-sm text-muted-foreground">{result.reason}</div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
