import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy } from "lucide-react";

const BANNER: Record<string, string[]> = {
  // 5-row minimal banner font (subset). Each char is 5 rows tall.
  default: [
    "█▀▀ █░░ ▄▀█ █░█ █▀▄ █▀▀",
    "█▄▄ █▄▄ █▀█ █▄█ █▄▀ ██▄",
  ],
};

const BOXES = {
  single: { tl: "┌", tr: "┐", bl: "└", br: "┘", h: "─", v: "│", t: "┬", b: "┴", l: "├", r: "┤", x: "┼" },
  double: { tl: "╔", tr: "╗", bl: "╚", br: "╝", h: "═", v: "║", t: "╦", b: "╩", l: "╠", r: "╣", x: "╬" },
  round:  { tl: "╭", tr: "╮", bl: "╰", br: "╯", h: "─", v: "│", t: "┬", b: "┴", l: "├", r: "┤", x: "┼" },
  bold:   { tl: "┏", tr: "┓", bl: "┗", br: "┛", h: "━", v: "┃", t: "┳", b: "┻", l: "┣", r: "┫", x: "╋" },
} as const;

type Style = keyof typeof BOXES;

function box(text: string, style: Style, padding: number): string {
  const lines = text.split(/\r?\n/);
  const width = Math.max(...lines.map((l) => l.length));
  const c = BOXES[style];
  const padX = " ".repeat(padding);
  const top = c.tl + c.h.repeat(width + padding * 2) + c.tr;
  const bottom = c.bl + c.h.repeat(width + padding * 2) + c.br;
  const body = lines.map((l) => `${c.v}${padX}${l.padEnd(width)}${padX}${c.v}`);
  const pad = c.v + " ".repeat(width + padding * 2) + c.v;
  const padding_rows = Array(padding).fill(pad);
  return [top, ...padding_rows, ...body, ...padding_rows, bottom].join("\n");
}

export default function AsciiArt() {
  const [text, setText] = useDraft("ascii-box", "input", "Hello,\nUtilSmash!");
  const [style, setStyle] = useState<Style>("single");
  const [padding, setPadding] = useState(1);

  const out = useMemo(() => box(text, style, padding), [text, style, padding]);
  void BANNER;

  return (
    <ToolShell
      title="ASCII Box-Drawing Generator"
      description="Wrap text in Unicode box-drawing characters."
      actions={
        <Button size="sm" variant="outline" onClick={() => copyToClipboard(out)}>
          <Copy /> Copy
        </Button>
      }
    >
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div>
          <Label>Style</Label>
          <select value={style} onChange={(e) => setStyle(e.target.value as Style)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
            <option value="single">Single</option>
            <option value="double">Double</option>
            <option value="round">Round</option>
            <option value="bold">Bold</option>
          </select>
        </div>
        <div className="w-28">
          <Label>Padding</Label>
          <Input type="number" value={padding} onChange={(e) => setPadding(Math.max(0, Math.min(8, Number(e.target.value) || 0)))} className="mt-1" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <Label>Text</Label>
          <textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[200px] w-full rounded-md border bg-background p-2 font-mono-editor text-sm" />
        </div>
        <div>
          <Label>Output</Label>
          <pre className="mt-1 min-h-[200px] overflow-auto rounded-md border bg-card p-3 font-mono-editor text-sm">{out}</pre>
        </div>
      </div>
    </ToolShell>
  );
}
