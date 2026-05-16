import { useEffect, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";

interface ChromeMem { totalJSHeapSize: number; usedJSHeapSize: number; jsHeapSizeLimit: number }
interface ChromePerf extends Performance { memory?: ChromeMem }
interface ChromeNav { connection?: { effectiveType?: string; downlink?: number; rtt?: number; saveData?: boolean }; deviceMemory?: number; userAgentData?: { platform?: string; mobile?: boolean; brands?: { brand: string; version: string }[] } }

export default function PerfInfo() {
  const [mem, setMem] = useState<ChromeMem | null>(null);
  const [conn, setConn] = useState<{ effectiveType?: string; downlink?: number; rtt?: number; saveData?: boolean } | null>(null);
  const [info, setInfo] = useState<Record<string, string>>({});

  useEffect(() => {
    const nav = navigator as Navigator & ChromeNav;
    const perf = performance as ChromePerf;
    const update = () => {
      setMem(perf.memory ?? null);
      setConn(nav.connection ?? null);
      const ua = nav.userAgentData;
      setInfo({
        "User-Agent": navigator.userAgent,
        "Platform": ua?.platform ?? "—",
        "Mobile": ua?.mobile ? "yes" : "no",
        "Hardware concurrency (logical cores)": String(nav.hardwareConcurrency ?? "—"),
        "Device memory (GB)": nav.deviceMemory ? String(nav.deviceMemory) : "—",
        "Screen": `${screen.width} × ${screen.height} @ ${window.devicePixelRatio}x`,
        "Window": `${window.innerWidth} × ${window.innerHeight}`,
        "Color scheme": matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
        "Reduced motion": matchMedia("(prefers-reduced-motion: reduce)").matches ? "yes" : "no",
        "Language": navigator.language,
        "Languages": navigator.languages.join(", "),
        "Time zone": Intl.DateTimeFormat().resolvedOptions().timeZone,
        "Cookies enabled": String(navigator.cookieEnabled),
        "Online": String(navigator.onLine),
        "Brands": ua?.brands?.map((b) => `${b.brand}/${b.version}`).join(", ") ?? "—",
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const mb = (n: number) => (n / 1024 / 1024).toFixed(1) + " MB";

  return (
    <ToolShell title="Browser / Performance Info" description="What the browser knows about your machine. Useful for repro reports.">
      <div className="space-y-6">
        {mem && (
          <section>
            <Label>JS heap (Chromium only)</Label>
            <div className="mt-1 rounded-md border bg-card p-3">
              <div className="text-sm">
                Used <span className="font-mono-editor">{mb(mem.usedJSHeapSize)}</span> /
                Total <span className="font-mono-editor">{mb(mem.totalJSHeapSize)}</span> /
                Limit <span className="font-mono-editor">{mb(mem.jsHeapSizeLimit)}</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded bg-muted">
                <div className="h-full bg-primary" style={{ width: `${(mem.usedJSHeapSize / mem.jsHeapSizeLimit) * 100}%` }} />
              </div>
            </div>
          </section>
        )}

        {conn && (
          <section>
            <Label>Network (best-effort)</Label>
            <div className="mt-1 rounded-md border bg-card p-3 text-sm">
              <div>Effective type: <span className="font-mono-editor">{conn.effectiveType ?? "—"}</span></div>
              <div>Downlink: <span className="font-mono-editor">{conn.downlink ?? "—"} Mbps</span></div>
              <div>RTT: <span className="font-mono-editor">{conn.rtt ?? "—"} ms</span></div>
              <div>Save data: <span className="font-mono-editor">{conn.saveData ? "on" : "off"}</span></div>
            </div>
          </section>
        )}

        <section>
          <Label>Browser & device</Label>
          <table className="mt-1 w-full rounded-md border bg-card text-sm">
            <tbody>
              {Object.entries(info).map(([k, v]) => (
                <tr key={k} className="border-t first:border-t-0"><td className="w-1/3 px-3 py-2 text-muted-foreground">{k}</td><td className="break-all px-3 py-2 font-mono-editor text-xs">{v}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </ToolShell>
  );
}
