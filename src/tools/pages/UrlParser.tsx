import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy, Trash2, Plus } from "lucide-react";

interface Param { id: string; key: string; value: string }

const SAMPLE = "https://user:pass@api.example.com:8443/v1/users?page=2&size=20&tag=admin&tag=editor#section";

export default function UrlParser() {
  const [text, setText] = useState(SAMPLE);

  const parsed = useMemo(() => {
    try { return { ok: true as const, url: new URL(text) }; }
    catch (e) { return { ok: false as const, error: e instanceof Error ? e.message : "Invalid URL" }; }
  }, [text]);

  const [params, setParams] = useState<Param[]>(() => {
    try {
      return [...new URL(SAMPLE).searchParams.entries()].map(([k, v]) => ({ id: crypto.randomUUID(), key: k, value: v }));
    } catch { return []; }
  });

  const apply = () => {
    if (!parsed.ok) return;
    const u = new URL(parsed.url.toString());
    u.search = "";
    for (const p of params) if (p.key) u.searchParams.append(p.key, p.value);
    setText(u.toString());
  };

  const updateParam = (id: string, patch: Partial<Param>) =>
    setParams((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  return (
    <ToolShell
      title="URL Parser & Query Editor"
      description="Break a URL into parts, edit query params, rebuild."
      actions={
        <Button size="sm" variant="outline" onClick={() => copyToClipboard(text)}>
          <Copy /> Copy URL
        </Button>
      }
    >
      <div className="space-y-3">
        <div>
          <Label>URL</Label>
          <Input value={text} onChange={(e) => setText(e.target.value)} className="mt-1 font-mono-editor" />
          {!parsed.ok && <div className="mt-1 text-sm text-destructive">{parsed.error}</div>}
        </div>

        {parsed.ok && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <Label>Components</Label>
              <table className="mt-1 w-full overflow-hidden rounded-md border bg-card font-mono-editor text-xs">
                <tbody>
                  {[
                    ["protocol", parsed.url.protocol],
                    ["username", parsed.url.username],
                    ["password", parsed.url.password],
                    ["host", parsed.url.host],
                    ["hostname", parsed.url.hostname],
                    ["port", parsed.url.port],
                    ["pathname", parsed.url.pathname],
                    ["search", parsed.url.search],
                    ["hash", parsed.url.hash],
                    ["origin", parsed.url.origin],
                  ].map(([k, v]) => (
                    <tr key={k} className="border-t">
                      <td className="px-3 py-1 text-muted-foreground">{k}</td>
                      <td className="px-3 py-1 break-all">{v || <span className="text-muted-foreground">—</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <Label>Query parameters ({params.length})</Label>
                <Button size="sm" variant="outline" onClick={() => setParams((p) => [...p, { id: crypto.randomUUID(), key: "", value: "" }])}>
                  <Plus /> Add
                </Button>
              </div>
              <div className="space-y-2">
                {params.map((p) => (
                  <div key={p.id} className="flex items-center gap-2">
                    <Input value={p.key} onChange={(e) => updateParam(p.id, { key: e.target.value })} placeholder="key" className="font-mono-editor" />
                    <Input value={p.value} onChange={(e) => updateParam(p.id, { value: e.target.value })} placeholder="value" className="font-mono-editor" />
                    <Button size="icon" variant="ghost" onClick={() => setParams((arr) => arr.filter((x) => x.id !== p.id))}>
                      <Trash2 />
                    </Button>
                  </div>
                ))}
              </div>
              <Button onClick={apply} className="mt-2">Apply to URL</Button>
            </div>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
