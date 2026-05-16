import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadText } from "@/lib/utils";
import { Copy, Download, Plus, Minus } from "lucide-react";

const ROWS0 = 8;
const COLS0 = 5;

function emptyGrid(rows: number, cols: number): string[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(""));
}

function toCsv(grid: string[][]): string {
  const esc = (s: string) => (/[,"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return grid.map((r) => r.map(esc).join(",")).join("\n");
}

export default function GridEditor() {
  const [grid, setGrid] = useState<string[][]>(() => {
    const g = emptyGrid(ROWS0, COLS0);
    g[0] = ["Name", "Email", "Role", "Active", "Notes"];
    g[1] = ["Alice", "alice@example.com", "admin", "true", ""];
    g[2] = ["Bob", "bob@example.com", "editor", "true", ""];
    return g;
  });

  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  const setCell = (r: number, c: number, v: string) => {
    setGrid((g) => g.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)));
  };

  const addRow = () => setGrid((g) => [...g, Array(cols).fill("")]);
  const delRow = () => setGrid((g) => (g.length > 1 ? g.slice(0, -1) : g));
  const addCol = () => setGrid((g) => g.map((r) => [...r, ""]));
  const delCol = () => setGrid((g) => (cols > 1 ? g.map((r) => r.slice(0, -1)) : g));

  const csv = useMemo(() => toCsv(grid), [grid]);

  const colHeaders = useMemo(() => {
    const letters = (i: number): string => {
      let s = "";
      do { s = String.fromCharCode(65 + (i % 26)) + s; i = Math.floor(i / 26) - 1; } while (i >= 0);
      return s;
    };
    return Array.from({ length: cols }, (_, i) => letters(i));
  }, [cols]);

  return (
    <ToolShell
      title="Spreadsheet Grid Editor"
      description="Lightweight, in-memory grid. Tab to move, Enter to commit."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={addRow}><Plus /> Row</Button>
          <Button size="sm" variant="outline" onClick={delRow}><Minus /> Row</Button>
          <Button size="sm" variant="outline" onClick={addCol}><Plus /> Col</Button>
          <Button size="sm" variant="outline" onClick={delCol}><Minus /> Col</Button>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(csv)}><Copy /> Copy CSV</Button>
          <Button size="sm" variant="outline" onClick={() => downloadText("grid.csv", csv, "text/csv")}><Download /> Save</Button>
        </>
      }
    >
      <div className="mb-2 text-xs text-muted-foreground">{rows} rows · {cols} cols</div>
      <div className="overflow-auto rounded-md border bg-card">
        <table className="border-collapse text-sm">
          <thead>
            <tr>
              <th className="w-10 border-b border-r bg-muted/40 px-2 py-1 text-xs text-muted-foreground">#</th>
              {colHeaders.map((h, i) => (
                <th key={i} className="border-b border-r bg-muted/40 px-2 py-1 text-left text-xs text-muted-foreground">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.map((row, r) => (
              <tr key={r}>
                <td className="border-b border-r bg-muted/40 px-2 text-right text-xs text-muted-foreground">{r + 1}</td>
                {row.map((cell, c) => (
                  <td key={c} className="border-b border-r p-0">
                    <input
                      value={cell}
                      onChange={(e) => setCell(r, c, e.target.value)}
                      className="w-full min-w-[120px] bg-transparent px-2 py-1 font-mono-editor text-xs outline-none focus:bg-accent/30"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ToolShell>
  );
}
