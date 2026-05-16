import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy } from "lucide-react";

interface Node { name: string; children: Map<string, Node> }

function build(paths: string[]): Node {
  const root: Node = { name: "", children: new Map() };
  for (const p of paths) {
    const parts = p.split("/").filter(Boolean);
    let cur = root;
    for (const part of parts) {
      if (!cur.children.has(part)) cur.children.set(part, { name: part, children: new Map() });
      cur = cur.children.get(part)!;
    }
  }
  return root;
}
function render(node: Node, prefix = "", isLast = true): string {
  const entries = [...node.children.values()].sort((a, b) => a.name.localeCompare(b.name));
  let out = "";
  entries.forEach((child, i) => {
    const last = i === entries.length - 1;
    const elbow = last ? "└── " : "├── ";
    out += prefix + elbow + child.name + (child.children.size > 0 ? "/" : "") + "\n";
    out += render(child, prefix + (last ? "    " : "│   "), last);
  });
  // unused isLast param kept for readability
  void isLast;
  return out;
}

export default function FolderTree() {
  const [text, setText] = useState<string>("");
  const [name, setName] = useState("");

  const onPick = async (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list).map((f) => (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name);
    setText(arr.join("\n"));
    if (arr[0]) setName(arr[0].split("/")[0]);
  };

  const tree = useMemo(() => {
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (lines.length === 0) return "";
    const root = build(lines);
    return (name || ".") + "/\n" + render(root);
  }, [text, name]);

  return (
    <ToolShell
      title="Folder Structure Visualizer"
      description="Render an ASCII tree from a list of paths or a picked folder."
      actions={
        <Button size="sm" variant="outline" onClick={() => copyToClipboard(tree)}>
          <Copy /> Copy tree
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <Label>Pick a folder (browser indexed)</Label>
          <input
            type="file"
            /* @ts-expect-error non-standard */
            webkitdirectory=""
            directory=""
            multiple
            onChange={(e) => onPick(e.currentTarget.files)}
            className="mt-1 block text-sm file:mr-2 file:rounded-md file:border file:bg-secondary file:px-3 file:py-1"
          />
          <Label className="mt-4 block">Or paste paths (one per line)</Label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mt-1 min-h-[200px] w-full rounded-md border bg-background p-2 font-mono-editor text-xs"
            placeholder={"src/index.ts\nsrc/lib/utils.ts\nREADME.md"}
          />
        </div>
        <div>
          <Label>Tree</Label>
          <pre className="mt-1 max-h-[60vh] overflow-auto rounded-md border bg-card p-3 font-mono-editor text-xs leading-5">
            {tree || "(empty)"}
          </pre>
        </div>
      </div>
    </ToolShell>
  );
}
