import { ToolShell } from "@/components/ToolShell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/lib/theme";
import { useFavorites, useRecent } from "@/lib/favorites";
import { downloadText } from "@/lib/utils";
import { Sun, Moon, Trash2, Download, Upload } from "lucide-react";

const STORAGE_KEYS = [
  "utilsmash:theme",
  "utilsmash:favorites",
  "utilsmash:recent",
  "utilsmash:markdown",
];

export default function Settings() {
  const { theme, toggle } = useTheme();
  const { favorites } = useFavorites();
  const { recent } = useRecent();

  const clearAll = () => {
    if (!confirm("Clear all UtilSmash local data (theme, favorites, recents, markdown draft)?")) return;
    for (const k of STORAGE_KEYS) localStorage.removeItem(k);
    location.reload();
  };

  const exportData = () => {
    const data = Object.fromEntries(STORAGE_KEYS.map((key) => [key, localStorage.getItem(key)]));
    downloadText(
      `utilsmash-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), localStorage: data }, null, 2),
      "application/json"
    );
  };

  const importData = async (file: File | null) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as { localStorage?: Record<string, unknown> };
      if (!parsed.localStorage || typeof parsed.localStorage !== "object") throw new Error("Backup is missing localStorage data");
      for (const key of STORAGE_KEYS) {
        const value = parsed.localStorage[key];
        if (typeof value === "string") localStorage.setItem(key, value);
        else if (value === null) localStorage.removeItem(key);
      }
      location.reload();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Import failed");
    }
  };

  return (
    <ToolShell title="Settings" description="Preferences and local storage.">
      <div className="max-w-2xl space-y-6">
        <section>
          <Label>Theme</Label>
          <div className="mt-2 flex items-center gap-3">
            <Button variant="outline" onClick={toggle}>
              {theme === "dark" ? <Sun /> : <Moon />}
              Switch to {theme === "dark" ? "light" : "dark"}
            </Button>
            <span className="text-sm text-muted-foreground">Current: <span className="capitalize">{theme}</span></span>
          </div>
        </section>

        <section>
          <Label>Favorites ({favorites.length})</Label>
          <div className="mt-2 rounded-md border bg-card p-3 text-sm">
            {favorites.length === 0 ? (
              <span className="text-muted-foreground">No favorites yet — star a tool in the command palette (⌘/Ctrl + K).</span>
            ) : (
              <span className="font-mono-editor text-xs">{favorites.join(", ")}</span>
            )}
          </div>
        </section>

        <section>
          <Label>Recently used ({recent.length})</Label>
          <div className="mt-2 rounded-md border bg-card p-3 text-sm">
            {recent.length === 0 ? (
              <span className="text-muted-foreground">No tools opened yet.</span>
            ) : (
              <span className="font-mono-editor text-xs">{recent.join(", ")}</span>
            )}
          </div>
        </section>

        <section>
          <Label>Local data</Label>
          <div className="mt-2 rounded-md border bg-card p-3 text-sm">
            <p className="mb-3 text-muted-foreground">
              UtilSmash stores preferences and a few drafts in localStorage. Snippets (Code Snippet Organizer) live in IndexedDB and persist independently.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={exportData}>
                <Download /> Export backup
              </Button>
              <label className="inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-md border border-input bg-background px-3 text-xs font-medium hover:bg-accent hover:text-accent-foreground">
                <Upload className="h-4 w-4" /> Import backup
                <input type="file" accept="application/json" className="hidden" onChange={(e) => importData(e.currentTarget.files?.[0] ?? null)} />
              </label>
              <Button variant="destructive" size="sm" onClick={clearAll}>
                <Trash2 /> Clear all local data
              </Button>
            </div>
          </div>
        </section>

        <section>
          <Label>Shortcuts</Label>
          <table className="mt-2 w-full text-sm">
            <tbody>
              <tr className="border-t"><td className="py-2 font-mono-editor text-xs">⌘ / Ctrl + K</td><td className="py-2">Open command palette</td></tr>
              <tr className="border-t"><td className="py-2 font-mono-editor text-xs">Esc</td><td className="py-2">Close palette</td></tr>
              <tr className="border-t"><td className="py-2 font-mono-editor text-xs">↑ ↓ ↵</td><td className="py-2">Navigate and open</td></tr>
            </tbody>
          </table>
        </section>
      </div>
    </ToolShell>
  );
}
