import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { Copy } from "lucide-react";

const SAMPLE = `<library>
  <book id="1" genre="fiction">
    <title>Moby Dick</title>
    <author>Herman Melville</author>
  </book>
  <book id="2" genre="tech">
    <title>Clean Code</title>
    <author>Robert Martin</author>
  </book>
</library>`;

function xmlToObj(node: Element): unknown {
  const obj: Record<string, unknown> = {};
  for (const a of Array.from(node.attributes)) obj["@" + a.name] = a.value;
  const children = Array.from(node.children);
  if (children.length === 0) {
    const text = node.textContent?.trim() ?? "";
    if (Object.keys(obj).length === 0) return text;
    if (text) obj["#text"] = text;
    return obj;
  }
  for (const c of children) {
    const v = xmlToObj(c);
    const existing = obj[c.tagName];
    if (existing === undefined) obj[c.tagName] = v;
    else if (Array.isArray(existing)) (existing as unknown[]).push(v);
    else obj[c.tagName] = [existing, v];
  }
  return obj;
}

export default function XmlJson() {
  const [xml, setXml] = useDraft("xml-json", "xml", SAMPLE);
  const [xpath, setXpath] = useState("//book[@genre='tech']/title/text()");

  const { json, error } = useMemo(() => {
    try {
      const doc = new DOMParser().parseFromString(xml, "application/xml");
      const err = doc.querySelector("parsererror");
      if (err) return { json: "", error: err.textContent ?? "Parse error" };
      const root = doc.documentElement;
      return { json: JSON.stringify({ [root.tagName]: xmlToObj(root) }, null, 2), error: null };
    } catch (e) {
      return { json: "", error: e instanceof Error ? e.message : "Error" };
    }
  }, [xml]);

  const xpathResult = useMemo(() => {
    try {
      const doc = new DOMParser().parseFromString(xml, "application/xml");
      if (doc.querySelector("parsererror")) return "(invalid XML)";
      const it = doc.evaluate(xpath, doc, null, XPathResult.ANY_TYPE, null);
      const out: string[] = [];
      switch (it.resultType) {
        case XPathResult.NUMBER_TYPE: return String(it.numberValue);
        case XPathResult.STRING_TYPE: return it.stringValue;
        case XPathResult.BOOLEAN_TYPE: return String(it.booleanValue);
        default: {
          let n = it.iterateNext();
          while (n) { out.push(n.nodeValue ?? (n as Element).outerHTML ?? n.textContent ?? ""); n = it.iterateNext(); }
          return out.join("\n");
        }
      }
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [xml, xpath]);

  return (
    <ToolShell
      title="XML ↔ JSON + XPath"
      description="Convert XML to JSON and run XPath queries."
      actions={
        <Button size="sm" variant="outline" onClick={() => copyToClipboard(json)}>
          <Copy /> Copy JSON
        </Button>
      }
    >
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>XML</Label>
          <Textarea value={xml} onChange={(e) => setXml(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label>JSON</Label>
            {error && <span className="text-xs text-destructive">{error}</span>}
          </div>
          <Textarea value={json} readOnly className="flex-1 resize-none" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <Label>XPath</Label>
        <Input value={xpath} onChange={(e) => setXpath(e.target.value)} className="font-mono-editor" />
        <pre className="max-h-48 overflow-auto rounded-md border bg-card p-3 font-mono-editor text-xs">{xpathResult || "(no match)"}</pre>
      </div>
    </ToolShell>
  );
}
