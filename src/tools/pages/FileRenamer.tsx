import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard, downloadText } from "@/lib/utils";
import { Copy, Download } from "lucide-react";

const SAMPLE = `IMG_2024-01-01_001.jpg
IMG_2024-01-01_002.jpg
IMG_2024-01-01_003.jpg
Vacation Photo.png
Vacation Photo (1).png`;

export default function FileRenamer() {
  const [names, setNames] = useState(SAMPLE);
  const [pattern, setPattern] = useState("");
  const [replace, setReplace] = useState("");
  const [useRegex, setUseRegex] = useState(false);
  const [caseChange, setCaseChange] = useState<"none" | "lower" | "upper" | "kebab" | "snake">("none");
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [zero, setZero] = useState(false);
  const [start, setStart] = useState(1);
  const [pad, setPad] = useState(3);

  const list = useMemo(() => names.split(/\r?\n/).filter(Boolean), [names]);

  const renamed = useMemo(() => {
    let counter = start;
    return list.map((raw) => {
      let s = raw;
      if (pattern) {
        try {
          const re = useRegex ? new RegExp(pattern, "g") : new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
          s = s.replace(re, replace);
        } catch { /* ignore bad regex */ }
      }
      const dot = s.lastIndexOf(".");
      const stem = dot > 0 ? s.slice(0, dot) : s;
      const ext = dot > 0 ? s.slice(dot) : "";
      let newStem = stem;
      if (caseChange === "lower") newStem = newStem.toLowerCase();
      else if (caseChange === "upper") newStem = newStem.toUpperCase();
      else if (caseChange === "kebab") newStem = newStem.toLowerCase().replace(/[\s_]+/g, "-").replace(/[^a-z0-9-]/g, "");
      else if (caseChange === "snake") newStem = newStem.toLowerCase().replace(/[\s-]+/g, "_").replace(/[^a-z0-9_]/g, "");
      newStem = `${prefix}${newStem}${suffix}`;
      if (zero) newStem = `${String(counter++).padStart(pad, "0")}_${newStem}`;
      return { from: raw, to: newStem + ext };
    });
  }, [list, pattern, replace, useRegex, caseChange, prefix, suffix, zero, start, pad]);

  const script = renamed.map((r) => `mv ${JSON.stringify(r.from)} ${JSON.stringify(r.to)}`).join("\n");

  return (
    <ToolShell
      title="Bulk File Renamer"
      description="Preview rename operations and export a shell/PowerShell script. No files are touched."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(script)}><Copy /> Copy script</Button>
          <Button size="sm" variant="outline" onClick={() => downloadText("rename.sh", `#!/usr/bin/env bash\n${script}\n`, "text/plain")}><Download /> Save .sh</Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-3">
          <div>
            <Label>File names (one per line)</Label>
            <Textarea value={names} onChange={(e) => setNames(e.target.value)} className="mt-1 min-h-[200px]" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Find</Label>
              <Input value={pattern} onChange={(e) => setPattern(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Replace</Label>
              <Input value={replace} onChange={(e) => setReplace(e.target.value)} className="mt-1" />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} /> Treat find as regex
          </label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Prefix</Label>
              <Input value={prefix} onChange={(e) => setPrefix(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Suffix</Label>
              <Input value={suffix} onChange={(e) => setSuffix(e.target.value)} className="mt-1" />
            </div>
          </div>
          <div>
            <Label>Case</Label>
            <select
              value={caseChange}
              onChange={(e) => setCaseChange(e.target.value as typeof caseChange)}
              className="mt-1 block h-9 w-full rounded-md border bg-background px-2 text-sm"
            >
              <option value="none">No change</option>
              <option value="lower">lowercase</option>
              <option value="upper">UPPERCASE</option>
              <option value="kebab">kebab-case</option>
              <option value="snake">snake_case</option>
            </select>
          </div>
          <div className="flex items-end gap-2">
            <label className="inline-flex items-center gap-2 pb-2 text-sm">
              <input type="checkbox" checked={zero} onChange={(e) => setZero(e.target.checked)} /> Numeric prefix
            </label>
            <div className="w-20"><Label>Start</Label><Input type="number" value={start} onChange={(e) => setStart(Number(e.target.value) || 1)} className="mt-1" /></div>
            <div className="w-20"><Label>Pad</Label><Input type="number" value={pad} onChange={(e) => setPad(Number(e.target.value) || 1)} className="mt-1" /></div>
          </div>
        </div>

        <div>
          <Label>Preview</Label>
          <div className="mt-1 overflow-auto rounded-md border bg-card">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground"><tr><th className="px-3 py-2 text-left">From</th><th className="px-3 py-2 text-left">To</th></tr></thead>
              <tbody className="font-mono-editor">
                {renamed.map((r, i) => (
                  <tr key={i} className="border-t"><td className="px-3 py-1.5">{r.from}</td><td className="px-3 py-1.5 text-emerald-300">{r.to}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
