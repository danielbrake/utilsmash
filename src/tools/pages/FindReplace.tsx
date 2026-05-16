import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy } from "lucide-react";

export default function FindReplace() {
  const [text, setText] = useDraft("find-replace", "input", "Hello Alice. Hello Bob.\nHELLO Carol! hello daniel.");
  const [find, setFind] = useState("hello");
  const [replace, setReplace] = useState("Hi");
  const [useRegex, setUseRegex] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(true);
  const [multiline, setMultiline] = useState(false);
  const [dotAll, setDotAll] = useState(false);
  const [global, setGlobal] = useState(true);

  const { output, count, error } = useMemo(() => {
    if (!find) return { output: text, count: 0, error: null as string | null };
    try {
      let flags = "";
      if (global) flags += "g";
      if (ignoreCase) flags += "i";
      if (multiline) flags += "m";
      if (dotAll) flags += "s";
      const pat = useRegex ? find : find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(pat, flags);
      let c = 0;
      const out = text.replace(re, (...args) => {
        c++;
        const offset = args[args.length - 2];
        const groups = args.slice(1, -2);
        let s = replace;
        s = s.replace(/\$&/g, args[0]);
        s = s.replace(/\$(\d+)/g, (_, n) => groups[Number(n) - 1] ?? "");
        return s;
      });
      void global; void offset;
      return { output: out, count: c, error: null };
    } catch (e) {
      return { output: text, count: 0, error: e instanceof Error ? e.message : "Invalid regex" };
    }
  }, [text, find, replace, useRegex, ignoreCase, multiline, dotAll, global]);

  let offset = 0; void offset;

  return (
    <ToolShell
      title="Find & Replace"
      description="Plain or regex replace with capture-group references and flag preview."
      actions={<Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}><Copy /> Copy</Button>}
    >
      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <Label>Find</Label>
          <Input value={find} onChange={(e) => setFind(e.target.value)} className="mt-1 font-mono-editor" />
        </div>
        <div>
          <Label>Replace (supports $&, $1…)</Label>
          <Input value={replace} onChange={(e) => setReplace(e.target.value)} className="mt-1 font-mono-editor" />
        </div>
      </div>
      <div className="mb-3 flex flex-wrap gap-3 text-sm">
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} /> Regex</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} /> Case-insensitive (i)</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={global} onChange={(e) => setGlobal(e.target.checked)} /> Global (g)</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={multiline} onChange={(e) => setMultiline(e.target.checked)} /> Multiline (m)</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={dotAll} onChange={(e) => setDotAll(e.target.checked)} /> Dot-all (s)</label>
      </div>
      {error && <div className="mb-2 text-sm text-destructive">{error}</div>}
      <div className="grid h-[calc(100vh-22rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Input</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between"><Label>Result</Label><span className="text-xs text-muted-foreground">{count} replacement{count === 1 ? "" : "s"}</span></div>
          <Textarea value={output} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
