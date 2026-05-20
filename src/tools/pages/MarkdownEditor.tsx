import { useEffect, useMemo, useState } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const STORAGE = "utilsmash:markdown";

const DEFAULT = `# Hello, UtilSmash

This editor renders Markdown in real time.

## Features
- **Bold**, *italic*, \`code\`
- Lists, [links](https://example.com)
- Fenced blocks:

\`\`\`ts
function greet(name: string) {
  return \`Hi, \${name}!\`;
}
\`\`\`

> Tip: your text is auto-saved to localStorage.
`;

function readDraft(): string {
  try {
    return localStorage.getItem(STORAGE) ?? DEFAULT;
  } catch {
    return DEFAULT;
  }
}

export default function MarkdownEditor() {
  const [text, setText] = useState<string>(readDraft);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE, text);
    } catch {
      // Storage can be unavailable in private or locked-down browser contexts.
    }
  }, [text]);

  const html = useMemo(() => {
    const raw = marked.parse(text, { async: false }) as string;
    return DOMPurify.sanitize(raw);
  }, [text]);

  return (
    <ToolShell
      title="Markdown Editor"
      description="Live preview. Drafts persist locally."
      about={
        <>
          Uses <code>marked</code> for parsing (GFM-flavored) and <code>DOMPurify</code> to scrub the resulting HTML
          before injection. Draft survives reloads in localStorage. For diagrams in markdown, use the Mermaid Preview
          tool — this editor doesn&apos;t process fenced <code>mermaid</code> blocks.
        </>
      }
    >
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Markdown</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Preview</Label>
          <div
            className="md-preview flex-1 overflow-auto rounded-md border bg-card p-4"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
    </ToolShell>
  );
}
