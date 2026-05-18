import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadText } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { ChevronRight, ChevronDown, Copy, Download } from "lucide-react";

const SAMPLE = `{
  "name": "utilsmash",
  "version": 1,
  "features": ["json", "regex", "diff"],
  "config": { "darkMode": true, "limit": null }
}`;

function TreeNode({ name, value, depth = 0 }: { name?: string; value: unknown; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const isObj = value !== null && typeof value === "object";
  const isArr = Array.isArray(value);
  const indent = { paddingLeft: depth * 14 } as const;

  if (!isObj) {
    let cls = "text-emerald-400";
    if (typeof value === "number") cls = "text-amber-300";
    else if (typeof value === "boolean") cls = "text-purple-400";
    else if (value === null) cls = "text-muted-foreground italic";
    const display =
      typeof value === "string" ? `"${value}"` : value === null ? "null" : String(value);
    return (
      <div className="font-mono-editor leading-6" style={indent}>
        {name !== undefined && <span className="text-sky-300">{`"${name}"`}: </span>}
        <span className={cls}>{display}</span>
      </div>
    );
  }

  const entries = isArr
    ? (value as unknown[]).map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>);
  const open_br = isArr ? "[" : "{";
  const close_br = isArr ? "]" : "}";

  return (
    <div className="font-mono-editor leading-6" style={indent}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 hover:text-foreground"
      >
        {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        {name !== undefined && <span className="text-sky-300">{`"${name}"`}: </span>}
        <span className="text-muted-foreground">
          {open_br}
          {!open && ` … ${entries.length} ${isArr ? "items" : "keys"} `}
          {!open && close_br}
        </span>
      </button>
      {open &&
        entries.map(([k, v]) => (
          <TreeNode key={k} name={isArr ? undefined : k} value={v} depth={depth + 1} />
        ))}
      {open && (
        <div style={{ paddingLeft: depth * 14 }} className="text-muted-foreground">
          {close_br}
        </div>
      )}
    </div>
  );
}

export default function JsonVisualizer() {
  const [text, setText] = useDraft("json", "input", SAMPLE);
  const parsed = useMemo(() => {
    try {
      return { value: JSON.parse(text), error: null as string | null };
    } catch (e) {
      return { value: null, error: e instanceof Error ? e.message : "Invalid JSON" };
    }
  }, [text]);

  const formatted = useMemo(() => {
    if (parsed.error) return text;
    return JSON.stringify(parsed.value, null, 2);
  }, [parsed, text]);

  return (
    <ToolShell
      title="JSON Visualizer / Editor"
      description="Paste JSON to validate, pretty-print, and explore as a tree."
      about={
        <>
          For huge arrays (10k+ items), open the JSON Large-File Explorer instead — the tree view renders everything
          and gets slow. For broken JSON with comments or trailing commas, use the JSON Repair tool first.
        </>
      }
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => setText(formatted)} disabled={!!parsed.error}>
            Format
          </Button>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(formatted)}>
            <Copy /> Copy
          </Button>
          <Button size="sm" variant="outline" onClick={() => downloadText("data.json", formatted, "application/json")}>
            <Download /> Save
          </Button>
        </>
      }
    >
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Input</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
          {parsed.error && <div className="text-sm text-destructive">{parsed.error}</div>}
        </div>
        <div className="flex flex-col gap-2">
          <Label>Tree</Label>
          <div className="flex-1 overflow-auto rounded-md border bg-card p-3">
            {!parsed.error && <TreeNode value={parsed.value} />}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
