import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUrlState } from "@/lib/urlState";
import { ShareLinkButton } from "@/components/ShareLinkButton";

function slugify(input: string, sep: string, lower: boolean): string {
  // Decompose, strip diacritics, drop non [A-Za-z0-9], collapse, trim.
  let s = input.normalize("NFKD").replace(/[̀-ͯ]/g, "");
  if (lower) s = s.toLowerCase();
  s = s.replace(/[^A-Za-z0-9]+/g, sep);
  s = s.replace(new RegExp(`^${escapeRe(sep)}+|${escapeRe(sep)}+$`, "g"), "");
  s = s.replace(new RegExp(`${escapeRe(sep)}{2,}`, "g"), sep);
  return s;
}
function escapeRe(s: string) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

export default function Slugify() {
  const [text, setText] = useUrlState("t", "Hello, world!  Café Résumé — 北京 2025");
  const [sep, setSep] = useUrlState("s", "-");
  const [lower, setLower] = useState(true);
  const [maxLen, setMaxLen] = useState(60);

  const slugs = useMemo(() => {
    return text.split(/\r?\n/).map((line) => {
      const s = slugify(line, sep, lower);
      return s.length > maxLen ? s.slice(0, maxLen).replace(new RegExp(`${escapeRe(sep)}[^${escapeRe(sep)}]*$`), "") : s;
    });
  }, [text, sep, lower, maxLen]);

  return (
    <ToolShell title="Slug / URL-Safe Name Generator" description="Turn arbitrary text into safe identifiers — handles diacritics and Unicode." actions={<ShareLinkButton />}>
      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div><Label>Separator</Label><Input value={sep} onChange={(e) => setSep(e.target.value)} maxLength={3} className="mt-1" /></div>
        <div><Label>Max length</Label><Input type="number" value={maxLen} onChange={(e) => setMaxLen(Math.max(8, Math.min(200, Number(e.target.value) || 60)))} className="mt-1" /></div>
        <label className="mt-6 inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> Lowercase</label>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>Input (one per line)</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[320px]" />
        </div>
        <div>
          <Label>Slugs</Label>
          <Textarea value={slugs.join("\n")} readOnly className="mt-1 min-h-[320px]" />
        </div>
      </div>
    </ToolShell>
  );
}
