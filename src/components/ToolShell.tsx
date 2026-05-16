import { ReactNode, useState } from "react";
import { Info, X } from "lucide-react";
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

      <div className="flex-1 overflow-auto p-6">{children}</div>
    </div>
  );
}

export { Button };
