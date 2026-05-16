import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDraft } from "@/lib/drafts";

const SAMPLE = `diff --git a/src/app.ts b/src/app.ts
index abc123..def456 100644
--- a/src/app.ts
+++ b/src/app.ts
@@ -1,5 +1,7 @@
 import express from "express";
+import cors from "cors";

 const app = express();
+app.use(cors());

 app.get("/", (_req, res) => res.send("Hi"));
`;

interface Line { kind: "ctx" | "add" | "del" | "hunk" | "file" | "meta"; text: string }

function parse(text: string): Line[] {
  return text.split(/\r?\n/).map((raw): Line => {
    if (raw.startsWith("diff --git") || raw.startsWith("---") || raw.startsWith("+++")) return { kind: "file", text: raw };
    if (raw.startsWith("@@")) return { kind: "hunk", text: raw };
    if (raw.startsWith("+")) return { kind: "add", text: raw };
    if (raw.startsWith("-")) return { kind: "del", text: raw };
    if (raw.startsWith("index ") || raw.startsWith("new file") || raw.startsWith("deleted file")) return { kind: "meta", text: raw };
    return { kind: "ctx", text: raw };
  });
}

export default function GitDiff() {
  const [text, setText] = useDraft("git-diff", "input", SAMPLE);
  const lines = useMemo(() => parse(text), [text]);

  return (
    <ToolShell title="Git Diff Visualizer" description="Paste unified diff output to render it with syntax highlighting.">
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Unified diff</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Rendered</Label>
          <pre className="flex-1 overflow-auto rounded-md border bg-card p-3 font-mono-editor text-xs leading-5">
            {lines.map((l, i) => {
              const cls = {
                add: "bg-emerald-500/10 text-emerald-300",
                del: "bg-red-500/10 text-red-300",
                hunk: "text-sky-300 font-semibold",
                file: "text-amber-300",
                meta: "text-muted-foreground",
                ctx: "text-foreground/80",
              }[l.kind];
              return (
                <div key={i} className={cls}>
                  {l.text || " "}
                </div>
              );
            })}
          </pre>
        </div>
      </div>
    </ToolShell>
  );
}
