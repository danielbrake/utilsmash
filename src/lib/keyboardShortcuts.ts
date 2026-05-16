import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// `g` then a navigation key (h/s) within 800ms triggers a jump.
// `/` focuses the sidebar search if present.

export function useGlobalShortcuts() {
  const navigate = useNavigate();

  useEffect(() => {
    let waitingForG = false;
    let gTimer: number | undefined;

    const isTypingTarget = (el: EventTarget | null) => {
      const e = el as HTMLElement | null;
      if (!e) return false;
      if (e.isContentEditable) return true;
      const tag = e.tagName?.toLowerCase();
      return tag === "input" || tag === "textarea" || tag === "select";
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;

      if (waitingForG) {
        waitingForG = false;
        window.clearTimeout(gTimer);
        if (e.key === "h") { e.preventDefault(); navigate("/"); return; }
        if (e.key === "s") { e.preventDefault(); navigate("/settings"); return; }
        return;
      }

      if (e.key === "g") {
        waitingForG = true;
        gTimer = window.setTimeout(() => { waitingForG = false; }, 800);
        return;
      }

      if (e.key === "/") {
        const sidebarSearch = document.querySelector<HTMLInputElement>('aside input[placeholder^="Search tools"]');
        if (sidebarSearch) { e.preventDefault(); sidebarSearch.focus(); sidebarSearch.select(); }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(gTimer);
    };
  }, [navigate]);
}
