import { ReactNode, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Info, X, ChevronDown, ChevronRight, BookOpen } from "lucide-react";
import { Button } from "./ui/button";

interface ToolShellProps {
  title: string;
  description?: string;
  about?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

export function ToolShell({ title, description, about, actions, children }: ToolShellProps) {
  const [showAbout, setShowAbout] = useState(false);
  const slug = useToolSlug();

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            {title}
            {about && (
              <button
                onClick={() => setShowAbout((v) => !v)}
                className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                title="About this tool"
              >
                <Info className="h-4 w-4" />
              </button>
            )}
          </h1>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>

      {about && showAbout && (
        <div className="flex items-start gap-3 border-b border-border bg-card/40 px-6 py-3 text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <div className="flex-1 leading-relaxed text-muted-foreground">{about}</div>
          <button onClick={() => setShowAbout(false)} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-auto p-6">
        {children}
        {slug && <ToolDocsPanel slug={slug} />}
      </div>
    </div>
  );
}

function useToolSlug(): string | null {
  const { pathname } = useLocation();
  const m = pathname.match(/^\/tools\/([^/]+)/);
  return m ? m[1] : null;
}

interface DocsModule {
  docs: Record<string, () => ReactNode>;
  BeginnerGuide?: (props: { slug: string }) => ReactNode;
}

function ToolDocsPanel({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [mod, setMod] = useState<DocsModule | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!open || mod || loadFailed) return;
    import("@/tools/docs")
      .then((m) => setMod(m as unknown as DocsModule))
      .catch(() => setLoadFailed(true));
  }, [open, mod, loadFailed]);

  const entry = mod?.docs[slug];
  const hasDocs = mod ? !!entry : true; // assume yes until proven otherwise

  return (
    <section className="mt-8 border-t pt-4">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        <BookOpen className="h-4 w-4" />
        <span className="font-medium">Documentation &amp; tutorial</span>
      </button>
      {open && (
        <div className="mt-2 rounded-md border bg-card/40 px-5 py-4 text-sm leading-relaxed">
          {!mod && !loadFailed && <div className="text-muted-foreground">Loading…</div>}
          {loadFailed && <div className="text-muted-foreground">Failed to load documentation.</div>}
          {mod && !entry && (
            <div className="text-muted-foreground">No documentation written for this tool yet.</div>
          )}
          {mod && entry && (
            <div className="prose-doc">
              {mod.BeginnerGuide && <mod.BeginnerGuide slug={slug} />}
              {entry()}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
