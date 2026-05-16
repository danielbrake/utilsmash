import { useEffect, useMemo, useState } from "react";
import mermaid from "mermaid";
import DOMPurify from "dompurify";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDraft } from "@/lib/drafts";
import { HistoryDropdown } from "@/components/HistoryDropdown";

const SAMPLE = `flowchart LR
  A[Write code] --> B{Build passes?}
  B -- yes --> C[Ship]
  B -- no --> A`;

mermaid.initialize({ startOnLoad: false, theme: "dark", securityLevel: "strict" });

export default function MermaidPreview() {
  const [source, setSource] = useDraft("mermaid", "source", SAMPLE);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const id = useMemo(() => `mermaid-${Math.random().toString(36).slice(2)}`, []);

  useEffect(() => {
    let cancelled = false;
    mermaid.render(id, source).then((res) => {
      if (!cancelled) { setSvg(DOMPurify.sanitize(res.svg, { ADD_TAGS: ["svg", "path", "marker"], ADD_ATTR: ["viewBox", "marker-end", "d"] })); setError(null); }
    }).catch((e: unknown) => {
      if (!cancelled) { setSvg(""); setError(e instanceof Error ? e.message : "Render failed"); }
    });
    return () => { cancelled = true; };
  }, [id, source]);

  return (
    <ToolShell
      title="Mermaid Preview"
      description="Render Mermaid diagrams locally."
      about={
        <>
          Supports the standard Mermaid diagram types: <code>flowchart</code>, <code>sequenceDiagram</code>,
          <code> classDiagram</code>, <code>stateDiagram</code>, <code>erDiagram</code>, <code>gantt</code>,
          <code> pie</code>, and more. Security level is <code>strict</code> + SVG output is run through DOMPurify
          before injection.
        </>
      }
      actions={<HistoryDropdown slug="mermaid" field="source" current={source} onPick={(v) => setSource(v)} label="Saved diagrams" />}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div><Label>Mermaid source</Label><Textarea value={source} onChange={(e) => setSource(e.target.value)} className="mt-1 min-h-[520px] font-mono-editor" /></div>
        <div><Label>Preview</Label><div className="mt-1 min-h-[520px] overflow-auto rounded-md border bg-card p-4">{error ? <div className="text-sm text-destructive">{error}</div> : <div dangerouslySetInnerHTML={{ __html: svg }} />}</div></div>
      </div>
    </ToolShell>
  );
}
