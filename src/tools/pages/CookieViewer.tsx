import { useEffect, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCw, Trash2 } from "lucide-react";

interface Cookie { name: string; value: string }

function readCookies(): Cookie[] {
  const raw = document.cookie || "";
  if (!raw) return [];
  return raw.split(";").map((p) => {
    const s = p.trim();
    const i = s.indexOf("=");
    return { name: i >= 0 ? s.slice(0, i) : s, value: i >= 0 ? decodeURIComponent(s.slice(i + 1)) : "" };
  });
}

export default function CookieViewer() {
  const [cookies, setCookies] = useState<Cookie[]>([]);
  const [filter, setFilter] = useState("");

  const refresh = () => setCookies(readCookies());
  useEffect(refresh, []);

  const remove = (name: string) => {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    setTimeout(refresh, 50);
  };

  const filtered = cookies.filter((c) => !filter || c.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <ToolShell
      title="Cookie Viewer (this origin)"
      description="Lists cookies readable from JavaScript. HttpOnly cookies are intentionally invisible to JS — they won't appear here."
      about={
        <>
          Browser DevTools (Application → Cookies) shows everything including <code>HttpOnly</code> and attributes
          like <code>SameSite</code>. <code>document.cookie</code> only shows name=value pairs, no attributes. Use the
          Cookie Parser tool to decode <code>Set-Cookie</code> response headers in full.
        </>
      }
      actions={
        <Button size="sm" variant="outline" onClick={refresh}><RefreshCw /> Refresh</Button>
      }
    >
      <div className="mb-3 flex items-end gap-3">
        <div className="flex-1"><Label>Filter</Label><Input value={filter} onChange={(e) => setFilter(e.target.value)} className="mt-1" /></div>
        <span className="mb-2 text-xs text-muted-foreground">{cookies.length} cookies</span>
      </div>
      <div className="overflow-auto rounded-md border bg-card">
        {filtered.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">No JS-visible cookies on this origin.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground"><tr><th className="px-3 py-2 text-left">Name</th><th className="px-3 py-2 text-left">Value</th><th className="px-3 py-2"></th></tr></thead>
            <tbody className="font-mono-editor text-xs">
              {filtered.map((c) => (
                <tr key={c.name} className="border-t">
                  <td className="px-3 py-1.5">{c.name}</td>
                  <td className="break-all px-3 py-1.5">{c.value}</td>
                  <td className="px-3 py-1.5 text-right"><Button size="icon" variant="ghost" onClick={() => remove(c.name)}><Trash2 /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Deletion attempts use <code>expires=…1970</code> on path <code>/</code>. Cookies set on other paths or domains may persist.
      </p>
    </ToolShell>
  );
}
