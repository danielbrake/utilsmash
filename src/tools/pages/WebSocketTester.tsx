import { useEffect, useRef, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface Msg { ts: number; dir: "out" | "in" | "info"; text: string }

export default function WebSocketTester() {
  const [url, setUrl] = useState("wss://echo.websocket.events/");
  const [body, setBody] = useState("hello");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [state, setState] = useState<"closed" | "connecting" | "open">("closed");
  const sockRef = useRef<WebSocket | null>(null);

  useEffect(() => () => sockRef.current?.close(), []);

  const append = (m: Msg) => setMessages((arr) => [...arr, m]);

  const connect = () => {
    if (sockRef.current) sockRef.current.close();
    setState("connecting");
    append({ ts: Date.now(), dir: "info", text: `Connecting to ${url}…` });
    try {
      const ws = new WebSocket(url);
      sockRef.current = ws;
      ws.onopen = () => { setState("open"); append({ ts: Date.now(), dir: "info", text: "Open" }); };
      ws.onclose = (e) => { setState("closed"); append({ ts: Date.now(), dir: "info", text: `Closed (${e.code}${e.reason ? ` ${e.reason}` : ""})` }); };
      ws.onerror = () => append({ ts: Date.now(), dir: "info", text: "Error" });
      ws.onmessage = (e) => append({ ts: Date.now(), dir: "in", text: typeof e.data === "string" ? e.data : "[binary]" });
    } catch (e) {
      setState("closed");
      append({ ts: Date.now(), dir: "info", text: e instanceof Error ? e.message : "Failed" });
    }
  };

  const send = () => {
    if (!sockRef.current || state !== "open") return;
    sockRef.current.send(body);
    append({ ts: Date.now(), dir: "out", text: body });
  };

  const close = () => sockRef.current?.close();

  return (
    <ToolShell title="WebSocket Tester" description="Open a WS connection and chat with it.">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Input value={url} onChange={(e) => setUrl(e.target.value)} className="flex-1 min-w-[280px] font-mono-editor" />
          {state !== "open" ? (
            <Button onClick={connect}>Connect</Button>
          ) : (
            <Button variant="outline" onClick={close}>Disconnect</Button>
          )}
          <span className="self-center text-xs text-muted-foreground">state: {state}</span>
        </div>

        <div>
          <Label>Message</Label>
          <div className="mt-1 flex gap-2">
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} className="flex-1 min-h-[80px]" />
            <Button onClick={send} disabled={state !== "open"}>Send</Button>
          </div>
        </div>

        <div>
          <Label>Transcript ({messages.length})</Label>
          <div className="mt-1 h-[40vh] overflow-auto rounded-md border bg-card p-2 font-mono-editor text-xs">
            {messages.map((m, i) => {
              const t = new Date(m.ts).toLocaleTimeString();
              const cls = m.dir === "out" ? "text-sky-300" : m.dir === "in" ? "text-emerald-300" : "text-muted-foreground italic";
              const arrow = m.dir === "out" ? "→" : m.dir === "in" ? "←" : "·";
              return <div key={i} className={cls}>{t} {arrow} {m.text}</div>;
            })}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
