import { useEffect, useRef, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function BpmTap() {
  const tapsRef = useRef<number[]>([]);
  const [bpm, setBpm] = useState<number | null>(null);
  const [tapCount, setTapCount] = useState(0);

  const tap = () => {
    const now = performance.now();
    tapsRef.current.push(now);
    // keep last 16 taps within 4 seconds
    tapsRef.current = tapsRef.current.filter((t) => now - t < 4000).slice(-16);
    setTapCount(tapsRef.current.length);
    if (tapsRef.current.length >= 2) {
      const intervals = tapsRef.current.slice(1).map((t, i) => t - tapsRef.current[i]);
      const avg = intervals.reduce((s, x) => s + x, 0) / intervals.length;
      setBpm(Math.round(60_000 / avg));
    }
  };

  const reset = () => { tapsRef.current = []; setBpm(null); setTapCount(0); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === " ") { e.preventDefault(); tap(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ms = bpm ? Math.round(60_000 / bpm) : 0;

  return (
    <ToolShell title="BPM Tap" description="Tap to measure tempo. Spacebar works too.">
      <div className="mx-auto max-w-md space-y-4 text-center">
        <Button onClick={tap} size="lg" className="h-32 w-32 rounded-full text-2xl">TAP</Button>
        <div className="rounded-md border bg-card p-6">
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">BPM</div>
          <div className="text-5xl font-bold">{bpm ?? "—"}</div>
          {bpm && <div className="mt-2 text-xs text-muted-foreground">{ms} ms per beat · {tapCount} taps</div>}
        </div>
        <Button variant="outline" onClick={reset}>Reset</Button>
        <Label className="block">Tip: tap on every beat for at least 4 beats. Older taps roll off after 4 seconds.</Label>
      </div>
    </ToolShell>
  );
}
