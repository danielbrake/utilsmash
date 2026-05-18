import { useMemo } from "react";
import { jsonrepair } from "jsonrepair";
import { ToolShell } from "@/components/ToolShell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDraft } from "@/lib/drafts";

const SAMPLE = `{
  // loose config pasted from a wiki
  name: 'UtilSmash',
  features: ['json', 'jwt', 'regex',],
  enabled: true,
}`;

export default function JsonRepair() {
  const [input, setInput] = useDraft("json-repair", "input", SAMPLE);

  const result = useMemo(() => {
    try {
      const repaired = jsonrepair(input);
      const pretty = JSON.stringify(JSON.parse(repaired), null, 2);
      return { output: pretty, error: null as string | null, changed: pretty !== input.trim() };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : "Unable to repair JSON", changed: false };
    }
  }, [input]);

  return (
    <ToolShell title="JSON Repair" description="Fix comments, single quotes, trailing commas, and similar JSON paste damage.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label>Broken JSON</Label>
            <Button size="sm" variant="outline" onClick={() => setInput(SAMPLE)}>Sample</Button>
          </div>
          <Textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[460px] font-mono-editor" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Repaired JSON</Label>
          <Textarea value={result.error ? "" : result.output} readOnly className="min-h-[460px] font-mono-editor" />
          {result.error ? <div className="text-sm text-destructive">{result.error}</div> : <div className="text-xs text-muted-foreground">{result.changed ? "Repair applied." : "Already valid JSON."}</div>}
        </div>
      </div>
    </ToolShell>
  );
}
