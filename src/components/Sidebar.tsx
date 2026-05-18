import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { Wrench, Search, Star, Settings as SettingsIcon, Sun, Moon, Command } from "lucide-react";
import { tools, categories, apiGroups, type ToolCategory, type ApiGroup } from "@/tools/registry";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { useFavorites } from "@/lib/favorites";
import { useTheme } from "@/lib/theme";
import { searchTools } from "@/lib/toolSearch";

export function Sidebar() {
  const [q, setQ] = useState("");
  const { isFav, toggle } = useFavorites();
  const { theme, toggle: toggleTheme } = useTheme();

  const grouped = useMemo(() => {
    const filtered = searchTools(q, tools);
    const map = new Map<ToolCategory, typeof tools>();
    for (const cat of categories) map.set(cat, []);
    for (const t of filtered) map.get(t.category)!.push(t);
    return map;
  }, [q]);

  const favTools = useMemo(() => tools.filter((t) => isFav(t.slug)), [isFav]);

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-border bg-card/30">
      <div className="flex items-center gap-2 px-4 py-4">
        <div className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground">
          <Wrench className="h-4 w-4" />
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold">UtilSmash</div>
          <div className="text-[11px] text-muted-foreground">Local-first utilities</div>
        </div>
        <button
          onClick={toggleTheme}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          title="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tools…"
            className="pl-8 h-8 text-xs"
          />
        </div>
        <div className="mt-1 px-1 text-[10px] text-muted-foreground">
          ⌘/Ctrl + K for command palette
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-4">
        {!q && favTools.length > 0 && (
          <div className="mt-3">
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Favorites
            </div>
            <ul className="space-y-0.5">
              {favTools.map((t) => (
                <ToolLink key={t.slug} tool={t} isFav={isFav(t.slug)} onToggle={() => toggle(t.slug)} />
              ))}
            </ul>
          </div>
        )}

        {categories.map((cat) => {
          const items = grouped.get(cat) ?? [];
          if (items.length === 0) return null;
          const groupedByApi = cat === "API" ? groupApiTools(items) : null;
          return (
            <div key={cat} className="mt-3">
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {cat}
              </div>
              {groupedByApi ? (
                apiGroups.map((g) => {
                  const sub = groupedByApi.get(g) ?? [];
                  if (sub.length === 0) return null;
                  return (
                    <div key={g} className="mt-1">
                      <div className="px-2 pt-0.5 text-[9px] font-medium uppercase tracking-wider text-muted-foreground/70">
                        {g}
                      </div>
                      <ul className="space-y-0.5">
                        {sub.map((t) => (
                          <ToolLink key={t.slug} tool={t} isFav={isFav(t.slug)} onToggle={() => toggle(t.slug)} />
                        ))}
                      </ul>
                    </div>
                  );
                })
              ) : (
                <ul className="space-y-0.5">
                  {items.map((t) => (
                    <ToolLink key={t.slug} tool={t} isFav={isFav(t.slug)} onToggle={() => toggle(t.slug)} />
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="flex items-center justify-between border-t border-border px-3 py-2">
        <NavLink to="/settings" className="flex items-center gap-2 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground">
          <SettingsIcon className="h-3.5 w-3.5" /> Settings
        </NavLink>
        <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Command className="h-3 w-3" /> K
        </span>
      </div>
    </aside>
  );
}

function groupApiTools(items: typeof tools) {
  const out = new Map<ApiGroup, typeof tools>();
  for (const g of apiGroups) out.set(g, []);
  const ungrouped: typeof tools = [];
  for (const t of items) {
    if (t.group) out.get(t.group)!.push(t);
    else ungrouped.push(t);
  }
  if (ungrouped.length) out.set("Request", [...(out.get("Request") ?? []), ...ungrouped]);
  return out;
}

interface ToolLinkProps {
  tool: (typeof tools)[number];
  isFav: boolean;
  onToggle: () => void;
}

function ToolLink({ tool, isFav, onToggle }: ToolLinkProps) {
  return (
    <li className="group flex items-center gap-1">
      <NavLink
        to={`/tools/${tool.slug}`}
        className={({ isActive }) =>
          cn(
            "group/link flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
            isActive
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
          )
        }
      >
        <tool.icon className="h-4 w-4 shrink-0 opacity-80 group-hover/link:opacity-100" />
        <span className="truncate">{tool.title}</span>
      </NavLink>
      <button
        onClick={(e) => { e.preventDefault(); onToggle(); }}
        className={cn(
          "rounded p-1 opacity-0 transition-opacity group-hover:opacity-100",
          isFav && "opacity-100"
        )}
        title={isFav ? "Unstar" : "Star"}
      >
        <Star className={cn("h-3.5 w-3.5", isFav ? "fill-amber-300 text-amber-300" : "text-muted-foreground")} />
      </button>
    </li>
  );
}
