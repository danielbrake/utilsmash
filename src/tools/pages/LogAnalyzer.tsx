import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDraft } from "@/lib/drafts";

const SAMPLE = `2025-05-14 09:31:22 INFO  startup complete
2025-05-14 09:31:25 DEBUG fetched 12 records
2025-05-14 09:32:01 WARN  slow query: 320ms
2025-05-14 09:32:03 ERROR upstream timeout
2025-05-14 09:32:05 INFO  retrying
2025-05-14 09:32:09 ERROR upstream timeout
2025-05-14 09:32:12 INFO  recovered`;

const LEVEL_RE = /\b(DEBUG|INFO|WARN(?:ING)?|ERROR|FATAL|TRACE)\b/i;
const COLORS: Record<string, string> = {
  DEBUG: "text-muted-foreground",
  INFO: "text-sky-300",
  WARN: "text-amber-300",
  WARNING: "text-amber-300",
  ERROR: "text-red-400",
  FATAL: "text-red-500 font-bold",
  TRACE: "text-violet-300",
};

export default function LogAnalyzer() {
  const [text, setText] = useDraft("log-analyzer", "input", SAMPLE);
  const [filter, setFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("ALL");

  const { lines, counts } = useMemo(() => {
    const all = text.split(/\r?\n/);
    const c: Record<string, number> = {};
    const parsed = all.map((line) => {
      const m = line.match(LEVEL_RE);
      const lvl = m ? m[1].toUpperCase() : "OTHER";
      c[lvl] = (c[lvl] ?? 0) + 1;
      return { raw: line, level: lvl };
    });
    return { lines: parsed, counts: c };
  }, [text]);

  const visible = useMemo(() => {
    const needle = filter.toLowerCase();
    return lines.filter(
      (l) =>
        (levelFilter === "ALL" || l.level === levelFilter) && (!needle || l.raw.toLowerCase().includes(needle))
    );
  }, [lines, filter, levelFilter]);

  return (
    <ToolShell title="Log File Analyzer" description="Filter, count, and highlight log lines by level.">
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Log input</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[180px]">
              <Label>Search</Label>
              <Input value={filter} onChange={(e) => setFilter(e.target.value)} className="mt-1" placeholder="substring…" />
            </div>
            <div>
              <Label>Level</Label>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="mt-1 h-9 rounded-md border bg-background px-2 text-sm"
              >
                <option>ALL</option>
                {Object.keys(counts).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {Object.entries(counts).map(([k, v]) => (
              <span key={k} className={`rounded border px-2 py-1 ${COLORS[k] ?? ""}`}>
                {k}: {v}
              </span>
            ))}
          </div>
          <pre className="flex-1 overflow-auto rounded-md border bg-card p-3 font-mono-editor text-xs leading-5">
            {visible.map((l, i) => (
              <div key={i} className={COLORS[l.level] ?? ""}>{l.raw || " "}</div>
            ))}
          </pre>
        </div>
      </div>
    </ToolShell>
  );
}
