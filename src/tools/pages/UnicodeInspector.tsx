import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDraft } from "@/lib/drafts";

interface Row { idx: number; ch: string; cp: number; hex: string; cat: string; utf8: string }

function category(cp: number): string {
  if (cp < 0x20 || cp === 0x7f) return "control";
  if (cp >= 0x30 && cp <= 0x39) return "digit";
  if ((cp >= 0x41 && cp <= 0x5a) || (cp >= 0x61 && cp <= 0x7a)) return "latin";
  if (cp >= 0x80 && cp <= 0xff) return "latin-1 suppl";
  if (cp >= 0x100 && cp <= 0x17f) return "latin extended-A";
  if (cp >= 0x370 && cp <= 0x3ff) return "greek";
  if (cp >= 0x400 && cp <= 0x4ff) return "cyrillic";
  if (cp >= 0x4e00 && cp <= 0x9fff) return "CJK unified";
  if (cp >= 0x3040 && cp <= 0x309f) return "hiragana";
  if (cp >= 0x30a0 && cp <= 0x30ff) return "katakana";
  if (cp >= 0x1f300 && cp <= 0x1faff) return "emoji";
  return "other";
}

function utf8Bytes(ch: string): string {
  const bytes = new TextEncoder().encode(ch);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join(" ");
}

export default function UnicodeInspector() {
  const [text, setText] = useDraft("unicode", "input", "Hi 👋  café résumé 北京 🔥");

  const rows = useMemo<Row[]>(() => {
    const arr: Row[] = [];
    let i = 0;
    for (const ch of [...text]) {
      const cp = ch.codePointAt(0) ?? 0;
      arr.push({ idx: i++, ch, cp, hex: cp.toString(16).toUpperCase().padStart(4, "0"), cat: category(cp), utf8: utf8Bytes(ch) });
    }
    return arr;
  }, [text]);

  return (
    <ToolShell title="Unicode Inspector" description="Inspect codepoints, UTF-8 bytes, and rough category for any character.">
      <div>
        <Label>Text</Label>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[100px] text-lg" />
        <div className="mt-1 text-xs text-muted-foreground">
          {text.length} JS code units · {rows.length} code points · {new TextEncoder().encode(text).length} UTF-8 bytes
        </div>
      </div>
      <div className="mt-4 max-h-[60vh] overflow-auto rounded-md border bg-card">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-card text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-left">#</th>
              <th className="px-3 py-2 text-left">Char</th>
              <th className="px-3 py-2 text-left">Code point</th>
              <th className="px-3 py-2 text-left">U+</th>
              <th className="px-3 py-2 text-left">UTF-8</th>
              <th className="px-3 py-2 text-left">Category</th>
              <th className="px-3 py-2 text-left">Escapes</th>
            </tr>
          </thead>
          <tbody className="font-mono-editor text-xs">
            {rows.map((r) => (
              <tr key={r.idx} className="border-t">
                <td className="px-3 py-1 text-muted-foreground">{r.idx}</td>
                <td className="px-3 py-1 text-base">{r.cp < 0x20 ? <span className="text-muted-foreground">·</span> : r.ch}</td>
                <td className="px-3 py-1">{r.cp}</td>
                <td className="px-3 py-1">U+{r.hex}</td>
                <td className="px-3 py-1">{r.utf8}</td>
                <td className="px-3 py-1 text-muted-foreground">{r.cat}</td>
                <td className="px-3 py-1">{r.cp <= 0xffff ? `\\u${r.hex}` : `\\u{${r.hex}}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ToolShell>
  );
}
