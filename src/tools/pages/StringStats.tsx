import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDraft } from "@/lib/drafts";

function readingTime(words: number): string {
  const min = words / 200;
  if (min < 1) return `${Math.max(1, Math.round(min * 60))} sec`;
  return `${Math.ceil(min)} min`;
}

export default function StringStats() {
  const [text, setText] = useDraft("string-stats", "input", "");

  const s = useMemo(() => {
    const lines = text.length === 0 ? 0 : text.split(/\r?\n/).length;
    const codeUnits = text.length;
    const codePoints = [...text].length;
    const bytes = new TextEncoder().encode(text).length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const sentences = (text.match(/[.!?]+(?:\s|$)/g) ?? []).length;
    const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim()).length;
    const longest = text.split(/\r?\n/).reduce((m, l) => Math.max(m, l.length), 0);
    const freq = new Map<string, number>();
    for (const c of text.toLowerCase()) {
      if (/[a-z0-9]/.test(c)) freq.set(c, (freq.get(c) ?? 0) + 1);
    }
    const top = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
    return { lines, codeUnits, codePoints, bytes, words, sentences, paragraphs, longest, top };
  }, [text]);

  const card = (label: string, value: string | number) => (
    <div className="rounded-md border bg-card p-3">
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono-editor text-lg">{typeof value === "number" ? value.toLocaleString() : value}</div>
    </div>
  );

  return (
    <ToolShell title="String Statistics" description="Counts, frequencies, and quick analytics for arbitrary text.">
      <Label>Text</Label>
      <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[200px]" placeholder="Paste any text — code, prose, logs…" />

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {card("Characters (UTF-16)", s.codeUnits)}
        {card("Code points", s.codePoints)}
        {card("UTF-8 bytes", s.bytes)}
        {card("Words", s.words)}
        {card("Sentences", s.sentences)}
        {card("Paragraphs", s.paragraphs)}
        {card("Lines", s.lines)}
        {card("Longest line", s.longest)}
        {card("Reading time", s.words ? readingTime(s.words) : "—")}
      </div>

      {s.top.length > 0 && (
        <div className="mt-4">
          <Label>Top alphanumeric characters</Label>
          <div className="mt-1 flex flex-wrap gap-2">
            {s.top.map(([c, n]) => (
              <span key={c} className="rounded border bg-card px-2 py-1 font-mono-editor text-xs">{c}: {n}</span>
            ))}
          </div>
        </div>
      )}
    </ToolShell>
  );
}
