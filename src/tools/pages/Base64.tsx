import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useUrlState } from "@/lib/urlState";
import { ShareLinkButton } from "@/components/ShareLinkButton";
import { Copy } from "lucide-react";

function encodeUtf8(s: string) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(s)));
}
function decodeUtf8(s: string) {
  const bin = atob(s.trim());
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export default function Base64() {
  const [mode, setMode] = useUrlState("m", "encode");
  const [input, setInput] = useUrlState("t", "Hello, world!");
  const output = useMemo(() => {
    try {
      return mode === "encode" ? encodeUtf8(input) : decodeUtf8(input);
    } catch (e) {
      return e instanceof Error ? `Error: ${e.message}` : "Error";
    }
  }, [input, mode]);

  return (
    <ToolShell
      title="Base64 Encoder / Decoder"
      description="UTF-8 safe. Operates entirely in-browser."
      actions={
        <>
          <ShareLinkButton />
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}>
            <Copy /> Copy output
          </Button>
        </>
      }
    >
      <Tabs value={mode} onValueChange={(v) => setMode(v)}>
        <TabsList>
          <TabsTrigger value="encode">Encode</TabsTrigger>
          <TabsTrigger value="decode">Decode</TabsTrigger>
        </TabsList>
        <TabsContent value={mode}>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <Label>{mode === "encode" ? "Plain text" : "Base64"}</Label>
              <Textarea value={input} onChange={(e) => setInput(e.target.value)} className="mt-1 min-h-[280px]" />
            </div>
            <div>
              <Label>{mode === "encode" ? "Base64" : "Plain text"}</Label>
              <Textarea value={output} readOnly className="mt-1 min-h-[280px]" />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </ToolShell>
  );
}
