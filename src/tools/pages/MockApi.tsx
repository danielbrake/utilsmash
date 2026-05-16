import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

interface Route {
  id: string;
  method: string;
  path: string;
  status: number;
  body: string;
  delayMs: number;
}

interface CallResult {
  status: number;
  ms: number;
  body: string;
}

const DEFAULT: Route[] = [
  {
    id: "1",
    method: "GET",
    path: "/users/1",
    status: 200,
    body: JSON.stringify({ id: 1, name: "Ada" }, null, 2),
    delayMs: 100,
  },
];

export default function MockApi() {
  const [routes, setRoutes] = useState<Route[]>(DEFAULT);
  const [reqMethod, setReqMethod] = useState("GET");
  const [reqPath, setReqPath] = useState("/users/1");
  const [result, setResult] = useState<CallResult | null>(null);

  const addRoute = () =>
    setRoutes((rs) => [
      ...rs,
      { id: crypto.randomUUID(), method: "GET", path: "/", status: 200, body: "{}", delayMs: 0 },
    ]);
  const removeRoute = (id: string) => setRoutes((rs) => rs.filter((r) => r.id !== id));
  const updateRoute = (id: string, patch: Partial<Route>) =>
    setRoutes((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const send = async () => {
    const route = routes.find((r) => r.method.toUpperCase() === reqMethod.toUpperCase() && r.path === reqPath);
    const start = performance.now();
    if (!route) {
      setResult({ status: 404, ms: 0, body: `// no route matches ${reqMethod} ${reqPath}` });
      return;
    }
    if (route.delayMs > 0) await new Promise((r) => setTimeout(r, route.delayMs));
    setResult({ status: route.status, ms: Math.round(performance.now() - start), body: route.body });
  };

  return (
    <ToolShell
      title="Local API Mock Server"
      description="Define routes and send simulated requests. All in-memory."
      about={
        <>
          Routes live in component state only — refresh and they&apos;re gone. For a persistent mock server you can hit
          from <code>fetch</code> or curl, use Mirage, MSW (browser service worker), or a real server. This tool is for
          quickly shaping response payloads without leaving the browser.
        </>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <Label>Routes</Label>
            <Button size="sm" variant="outline" onClick={addRoute}>+ Add route</Button>
          </div>
          <div className="space-y-3">
            {routes.map((r) => (
              <div key={r.id} className="rounded-md border bg-card p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Input value={r.method} onChange={(e) => updateRoute(r.id, { method: e.target.value })} className="w-20" />
                  <Input value={r.path} onChange={(e) => updateRoute(r.id, { path: e.target.value })} className="flex-1 min-w-[180px]" />
                  <Input
                    type="number"
                    value={r.status}
                    onChange={(e) => updateRoute(r.id, { status: Number(e.target.value) || 0 })}
                    className="w-20"
                  />
                  <Input
                    type="number"
                    value={r.delayMs}
                    onChange={(e) => updateRoute(r.id, { delayMs: Number(e.target.value) || 0 })}
                    className="w-24"
                    placeholder="delay ms"
                  />
                  <Button size="icon" variant="ghost" onClick={() => removeRoute(r.id)}>
                    <Trash2 />
                  </Button>
                </div>
                <Textarea
                  value={r.body}
                  onChange={(e) => updateRoute(r.id, { body: e.target.value })}
                  className="mt-2 min-h-[100px]"
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <Label>Try a request</Label>
          <div className="mt-2 flex gap-2">
            <Input value={reqMethod} onChange={(e) => setReqMethod(e.target.value)} className="w-20" />
            <Input value={reqPath} onChange={(e) => setReqPath(e.target.value)} className="flex-1" />
            <Button onClick={send}>Send</Button>
          </div>
          {result && (
            <div className="mt-3 rounded-md border bg-card p-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  status: <span className={result.status < 400 ? "text-emerald-400" : "text-destructive"}>{result.status}</span>
                </span>
                <span>{result.ms} ms</span>
              </div>
              <pre className="mt-2 max-h-[40vh] overflow-auto font-mono-editor text-xs">{result.body}</pre>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
