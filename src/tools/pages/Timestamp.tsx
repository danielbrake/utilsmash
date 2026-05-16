import { useEffect, useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy, RefreshCw } from "lucide-react";

const ZONES = ["UTC", "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "Europe/London", "Europe/Berlin", "Europe/Paris", "Asia/Tokyo", "Asia/Singapore", "Asia/Kolkata", "Australia/Sydney"];

function fmt(d: Date, tz: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      timeZone: tz,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false,
    }).format(d) + ` (${tz})`;
  } catch { return "(invalid timezone)"; }
}

export default function Timestamp() {
  const [text, setText] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const parsed = useMemo<Date | null>(() => {
    const t = text.trim();
    if (!t) return null;
    if (/^\d+$/.test(t)) {
      const n = Number(t);
      return new Date(t.length <= 10 ? n * 1000 : n);
    }
    const d = new Date(t);
    return isNaN(d.getTime()) ? null : d;
  }, [text]);

  return (
    <ToolShell
      title="Timestamp Converter"
      description="Unix ↔ ISO ↔ local time across time zones."
      actions={
        <Button size="sm" variant="outline" onClick={() => setText(String(Math.floor(Date.now() / 1000)))}>
          <RefreshCw /> Now
        </Button>
      }
    >
      <div className="space-y-4">
        <div>
          <Label>Input (unix seconds, milliseconds, or any parseable date)</Label>
          <Input value={text} onChange={(e) => setText(e.target.value)} className="mt-1 font-mono-editor" />
        </div>

        <div className="text-xs text-muted-foreground">
          Right now: <span className="font-mono-editor">{Math.floor(now.getTime() / 1000)}</span> (s) · <span className="font-mono-editor">{now.getTime()}</span> (ms)
        </div>

        {parsed && (
          <>
            <div className="rounded-md border bg-card p-3 text-sm">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  ["Unix (s)", String(Math.floor(parsed.getTime() / 1000))],
                  ["Unix (ms)", String(parsed.getTime())],
                  ["ISO 8601", parsed.toISOString()],
                  ["RFC 2822", parsed.toUTCString()],
                  ["Local", parsed.toString()],
                  ["Day of week", parsed.toLocaleDateString(undefined, { weekday: "long" })],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-start gap-2">
                    <span className="w-24 shrink-0 text-xs text-muted-foreground">{k}</span>
                    <span className="flex-1 font-mono-editor text-xs">{v}</span>
                    <Button size="icon" variant="ghost" onClick={() => copyToClipboard(v)}><Copy /></Button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>Across time zones</Label>
              <div className="mt-1 grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-3">
                {ZONES.map((z) => (
                  <div key={z} className="rounded border bg-card px-3 py-1.5 font-mono-editor text-xs">
                    {fmt(parsed, z)}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </ToolShell>
  );
}
