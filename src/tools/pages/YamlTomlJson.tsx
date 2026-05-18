import { useMemo, useState } from "react";
import YAML from "js-yaml";
import * as TOML from "smol-toml";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy, ArrowLeftRight } from "lucide-react";

type Fmt = "yaml" | "json" | "toml";

const SAMPLES: Record<Fmt, string> = {
  yaml: `name: utilsmash\nversion: 1\nfeatures:\n  - json\n  - regex\nconfig:\n  darkMode: true\n  limit: ~\n`,
  json: `{\n  "name": "utilsmash",\n  "version": 1,\n  "features": ["json", "regex"],\n  "config": { "darkMode": true, "limit": null }\n}`,
  toml: `name = "utilsmash"\nversion = 1\nfeatures = ["json", "regex"]\n\n[config]\ndarkMode = true\n`,
};

function parse(text: string, fmt: Fmt): unknown {
  if (fmt === "yaml") return YAML.load(text);
  if (fmt === "json") return JSON.parse(text);
  return TOML.parse(text);
}
function stringify(value: unknown, fmt: Fmt): string {
  if (fmt === "yaml") return YAML.dump(value, { indent: 2 });
  if (fmt === "json") return JSON.stringify(value, null, 2);
  return TOML.stringify(value as Record<string, unknown>);
}

export default function YamlTomlJson() {
  const [from, setFrom] = useState<Fmt>("yaml");
  const [to, setTo] = useState<Fmt>("json");
  const [input, setInput] = useDraft("yaml-toml-json", "input", SAMPLES.yaml);

  const output = useMemo(() => {
    try {
      const parsed = parse(input, from);
      return stringify(parsed, to);
    } catch (e) {
      return e instanceof Error ? `# ${e.message}` : "# error";
    }
  }, [input, from, to]);

  const swap = () => {
    setFrom(to);
    setTo(from);
    setInput(output);
  };

  return (
    <ToolShell
      title="YAML ↔ JSON ↔ TOML"
      description="Convert between the three most common config formats."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={swap}><ArrowLeftRight /> Swap</Button>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}><Copy /> Copy</Button>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div>
          <Label>From</Label>
          <select value={from} onChange={(e) => { const v = e.target.value as Fmt; setFrom(v); setInput(SAMPLES[v]); }} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
            <option value="yaml">YAML</option>
            <option value="json">JSON</option>
            <option value="toml">TOML</option>
          </select>
        </div>
        <div>
          <Label>To</Label>
          <select value={to} onChange={(e) => setTo(e.target.value as Fmt)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
            <option value="yaml">YAML</option>
            <option value="json">JSON</option>
            <option value="toml">TOML</option>
          </select>
        </div>
      </div>
      <div className="grid h-[calc(100vh-14rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>{from.toUpperCase()}</Label>
          <Textarea value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>{to.toUpperCase()}</Label>
          <Textarea value={output} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
