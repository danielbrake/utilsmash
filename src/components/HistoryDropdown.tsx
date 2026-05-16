import { useEffect, useState } from "react";
import { History, Trash2 } from "lucide-react";
import { listHistory, clearHistory, pushHistory } from "@/lib/toolHistory";
import { Button } from "@/components/ui/button";

interface HistoryDropdownProps {
  slug: string;
  field: string;
  current?: string;
  onPick: (value: string) => void;
  label?: string;
}

export function HistoryDropdown({ slug, field, current, onPick, label = "History" }: HistoryDropdownProps) {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<{ value: string; ts: number }[]>([]);

  useEffect(() => {
    if (!open) return;
    listHistory(slug, field).then((e) => setEntries(e.map((x) => ({ value: x.value, ts: x.ts }))));
  }, [open, slug, field]);

  const saveCurrent = async () => {
    if (!current || !current.trim()) return;
    await pushHistory(slug, field, current);
    setEntries(await listHistory(slug, field).then((e) => e.map((x) => ({ value: x.value, ts: x.ts }))));
  };

  return (
    <div className="relative">
      <Button size="sm" variant="outline" onClick={() => setOpen((v) => !v)}>
        <History /> {label}{entries.length > 0 ? ` (${entries.length})` : ""}
      </Button>
      {open && (
        <div className="absolute right-0 z-10 mt-1 w-[420px] rounded-md border bg-card shadow-lg">
          <div className="flex items-center justify-between border-b p-2 text-xs text-muted-foreground">
            <span>Recent {field}</span>
            <div className="flex gap-1">
              {current && current.trim() && (
                <button onClick={saveCurrent} className="rounded px-2 py-0.5 text-[11px] hover:bg-accent">Save current</button>
              )}
              <button
                onClick={async () => { await clearHistory(slug, field); setEntries([]); }}
                className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] hover:bg-accent"
                disabled={entries.length === 0}
              >
                <Trash2 className="h-3 w-3" /> Clear
              </button>
            </div>
          </div>
          <ul className="max-h-72 overflow-y-auto">
            {entries.length === 0 ? (
              <li className="p-3 text-xs text-muted-foreground">No saved entries yet. Hit "Save current" to start.</li>
            ) : (
              entries.map((e, i) => (
                <li key={i}>
                  <button
                    onClick={() => { onPick(e.value); setOpen(false); }}
                    className="block w-full border-b px-3 py-2 text-left last:border-b-0 hover:bg-accent"
                  >
                    <div className="truncate font-mono-editor text-xs">{e.value.slice(0, 80)}{e.value.length > 80 ? "…" : ""}</div>
                    <div className="text-[10px] text-muted-foreground">{new Date(e.ts).toLocaleString()}</div>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
