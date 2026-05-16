import { useMemo, useState } from "react";
import { JSONPath } from "jsonpath-plus";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { HistoryDropdown } from "@/components/HistoryDropdown";
import { Copy } from "lucide-react";

const SAMPLE = `{
  "store": {
    "book": [
      { "category": "fiction", "author": "Evelyn Waugh", "title": "Sword of Honour", "price": 12.99 },
      { "category": "fiction", "author": "Herman Melville", "title": "Moby Dick", "price": 8.99 },
      { "category": "tech", "author": "Robert Martin", "title": "Clean Code", "price": 32.0 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}`;

const EXAMPLES = [
  "$.store.book[*].title",
  "$..price",
  "$.store.book[?(@.price < 10)]",
  "$.store.book.length",
  "$..author",
];

export default function JsonPath() {
  const [json, setJson] = useState(SAMPLE);
  const [path, setPath] = useState("$.store.book[*].title");

  const result = useMemo(() => {
    try {
      const obj = JSON.parse(json);
      const res = JSONPath({ path, json: obj });
      return { ok: true as const, value: JSON.stringify(res, null, 2) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Error" };
    }
  }, [json, path]);

  return (
    <ToolShell
      title="JSONPath Playground"
      description="Query JSON with JSONPath expressions."
      about={
        <>
          JSONPath syntax: <code>$</code> root, <code>.name</code> child, <code>..name</code> descendant,
          <code> [n]</code> index, <code>[*]</code> all, <code>[?(@.price &lt; 10)]</code> filter, <code>length</code> on arrays.
          This tool uses <code>jsonpath-plus</code>, which is a superset of the original Stefan Gössner syntax.
        </>
      }
      actions={
        <>
          <HistoryDropdown slug="jsonpath" field="path" current={path} onPick={(v) => setPath(v)} label="Saved" />
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(result.ok ? result.value : "")}>
            <Copy /> Copy result
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div>
          <Label>JSONPath</Label>
          <Input value={path} onChange={(e) => setPath(e.target.value)} className="mt-1 font-mono-editor" />
          <div className="mt-1 flex flex-wrap gap-1 text-xs">
            {EXAMPLES.map((ex) => (
              <button key={ex} onClick={() => setPath(ex)} className="rounded border px-2 py-0.5 font-mono-editor hover:bg-accent">
                {ex}
              </button>
            ))}
          </div>
        </div>
        <div className="grid h-[calc(100vh-18rem)] grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>JSON</Label>
            <Textarea value={json} onChange={(e) => setJson(e.target.value)} className="flex-1 resize-none" />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Result</Label>
            <Textarea value={result.ok ? result.value : `// ${result.error}`} readOnly className="flex-1 resize-none" />
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
