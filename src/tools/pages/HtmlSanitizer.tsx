import { useMemo, useState } from "react";
import DOMPurify from "dompurify";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const SAMPLE = `<h2>Hello</h2>
<p onclick="alert(1)">Unsafe handler removed.</p>
<script>alert("xss")</script>
<a href="javascript:alert(1)">bad link</a>`;

export default function HtmlSanitizer() {
  const [html, setHtml] = useState(SAMPLE);
  const clean = useMemo(() => DOMPurify.sanitize(html), [html]);
  return (
    <ToolShell
      title="HTML Sanitizer / Preview"
      description="Sanitize pasted HTML and preview the cleaned result."
      about={
        <>
          Uses DOMPurify defaults: strips <code>&lt;script&gt;</code>, event-handler attributes (<code>onclick</code>),
          and <code>javascript:</code> URLs while keeping common safe tags. Same library used in the Markdown Editor
          and Mermaid Preview. Always sanitize before <code>innerHTML</code> with untrusted content.
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div><Label>Input HTML</Label><Textarea value={html} onChange={(e) => setHtml(e.target.value)} className="mt-1 min-h-[480px] font-mono-editor" /></div>
        <div><Label>Sanitized HTML</Label><Textarea value={clean} readOnly className="mt-1 min-h-[480px] font-mono-editor" /></div>
        <div><Label>Preview</Label><div className="md-preview mt-1 min-h-[480px] rounded-md border bg-card p-4" dangerouslySetInnerHTML={{ __html: clean }} /></div>
      </div>
    </ToolShell>
  );
}
