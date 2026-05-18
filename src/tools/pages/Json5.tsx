import { useMemo, useState } from "react";
import JSON5 from "json5";
import { useDraft } from "@/lib/drafts";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { ArrowLeftRight, Copy } from "lucide-react";

const SAMPLE = `{
  // human-friendly JSON5
  name: 'UtilSmash',
  features: ['json', 'jwt',],
  pi: 3.14, /* trailing comma OK */
}`;

export default function Json5() {
  const [mode, setMode] = useState<"json5→json" | "json→json5">("json5→json");
  const [input, setInput] = useDraft("json5", "input", SAMPLE);

  const output = useMemo(() => {
    try {
      if (mode === "json5→json") {
        return JSON.stringify(JSON5.parse(input), null, 2);
      }
      return JSON5.stringify(JSON.parse(input), null, 2);
    } catch (e) {
      return e instanceof Error ? `// ${e.message}` : "// error";
    }
  }, [input, mode]);

  const swap = () => {
    setMode((m) => (m === "json5→json" ? "json→json5" : "json5→json"));
    setInput(output);
  };

  return (
    <ToolShell
      title="JSON5 ↔ JSON"
      description="JSON5 allows comments, single quotes, trailing commas, and unquoted keys."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={swap}><ArrowLeftRight /> Swap</Button>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}><Copy /> Copy</Button>
        </>
      }
    >
      <div className="mb-2 text-xs text-muted-foreground">{mode}</div>
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Input</Label>
          <Textarea value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Output</Label>
          <Textarea value={output} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
