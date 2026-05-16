import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { tools } from "@/tools/registry";
import { useFavorites, useRecent } from "@/lib/favorites";
import { useTheme } from "@/lib/theme";
import { searchTools } from "@/lib/toolSearch";
import { Star, Sun, Moon, Settings, Home } from "lucide-react";

interface Item {
  id: string;
  label: string;
  hint?: string;
  Icon?: React.ComponentType<{ className?: string }>;
  action: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { recent } = useRecent();
  const { toggle, isFav } = useFavorites();
  const { theme, toggle: toggleTheme } = useTheme();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQ("");
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const needle = q.trim().toLowerCase();
    const toolItems: Item[] = tools.map((t) => ({
      id: `tool:${t.slug}`,
      label: t.title,
      hint: t.short,
      Icon: t.icon,
      action: () => navigate(`/tools/${t.slug}`),
    }));
    const actions: Item[] = [
      { id: "nav:home", label: "Go to Home", Icon: Home, action: () => navigate("/") },
      { id: "nav:settings", label: "Open Settings", Icon: Settings, action: () => navigate("/settings") },
      {
        id: "theme:toggle",
        label: `Switch to ${theme === "dark" ? "light" : "dark"} theme`,
        Icon: theme === "dark" ? Sun : Moon,
        action: toggleTheme,
      },
    ];
    let all = [...actions, ...toolItems];
    if (!needle && recent.length > 0) {
      const recentItems = recent
        .map((s) => tools.find((t) => t.slug === s))
        .filter((t): t is (typeof tools)[number] => Boolean(t))
        .map<Item>((t) => ({
          id: `recent:${t.slug}`,
          label: `Recent — ${t.title}`,
          Icon: t.icon,
          action: () => navigate(`/tools/${t.slug}`),
        }));
      all = [...recentItems, ...all];
    }
    if (!needle) return all.slice(0, 30);
    const matchedTools = searchTools(needle, tools).map((t) => `tool:${t.slug}`);
    return all.filter((it) => matchedTools.includes(it.id) || it.label.toLowerCase().includes(needle)).slice(0, 40);
  }, [q, navigate, recent, theme, toggleTheme]);

  useEffect(() => { setCursor(0); }, [items]);

  const run = (it: Item) => {
    setOpen(false);
    it.action();
  };

  const onKey: React.KeyboardEventHandler = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(items.length - 1, c + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(0, c - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); if (items[cursor]) run(items[cursor]); }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl p-0">
        <div className="border-b p-3">
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder="Search tools and actions…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <ul className="max-h-[60vh] overflow-y-auto p-1">
          {items.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-muted-foreground">No results.</li>
          )}
          {items.map((it, i) => {
            const slug = it.id.startsWith("tool:") ? it.id.slice(5) : null;
            return (
              <li
                key={it.id}
                onMouseEnter={() => setCursor(i)}
                onClick={() => run(it)}
                className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm ${i === cursor ? "bg-accent" : ""}`}
              >
                {it.Icon && <it.Icon className="h-4 w-4 opacity-70" />}
                <div className="min-w-0 flex-1">
                  <div className="truncate">{it.label}</div>
                  {it.hint && <div className="truncate text-xs text-muted-foreground">{it.hint}</div>}
                </div>
                {slug && (
                  <button
                    onClick={(e) => { e.stopPropagation(); toggle(slug); }}
                    className="rounded p-1 hover:bg-background"
                    title={isFav(slug) ? "Unstar" : "Star"}
                  >
                    <Star className={`h-3.5 w-3.5 ${isFav(slug) ? "fill-amber-300 text-amber-300" : "text-muted-foreground"}`} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <div className="border-t px-3 py-2 text-[11px] text-muted-foreground">
          ↑↓ navigate · ↵ open · ⌘/Ctrl + K to toggle
        </div>
      </DialogContent>
    </Dialog>
  );
}
