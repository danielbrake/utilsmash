import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { CommandPalette } from "./CommandPalette";
import { ErrorBoundary } from "./ErrorBoundary";
import { useRecent } from "@/lib/favorites";
import { useTheme } from "@/lib/theme";
import { toolsBySlug } from "@/tools/registry";
import { useGlobalShortcuts } from "@/lib/keyboardShortcuts";

export function Layout() {
  const loc = useLocation();
  const { push } = useRecent();
  useTheme();
  useGlobalShortcuts();

  useEffect(() => {
    const m = loc.pathname.match(/^\/tools\/([^/]+)$/);
    if (m && toolsBySlug[m[1]]) push(m[1]);
  }, [loc.pathname, push]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-hidden">
        <ErrorBoundary key={loc.pathname}>
          <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading…</div>}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <CommandPalette />
    </div>
  );
}
