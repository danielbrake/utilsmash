import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { useDraft } from "@/lib/drafts";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy } from "lucide-react";

type Mode = "merge-patch" | "json-patch";

// RFC 7396 — JSON Merge Patch.
function applyMergePatch(target: unknown, patch: unknown): unknown {
  if (patch === null || typeof patch !== "object" || Array.isArray(patch)) return patch;
  const out: Record<string, unknown> =
    target !== null && typeof target === "object" && !Array.isArray(target)
      ? { ...(target as Record<string, unknown>) }
      : {};
  for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
    if (v === null) delete out[k];
    else out[k] = applyMergePatch(out[k], v);
  }
  return out;
}

// RFC 6902 — JSON Patch (minimal subset: add, remove, replace, copy, move, test).
interface PatchOp { op: string; path: string; value?: unknown; from?: string }

function decodeToken(t: string) { return t.replace(/~1/g, "/").replace(/~0/g, "~"); }

function getAt(doc: unknown, path: string): unknown {
  if (path === "") return doc;
  const parts = path.split("/").slice(1).map(decodeToken);
  let cur: unknown = doc;
  for (const p of parts) {
    if (Array.isArray(cur)) cur = cur[Number(p)];
    else if (cur && typeof cur === "object") cur = (cur as Record<string, unknown>)[p];
    else return undefined;
  }
  return cur;
}

function setAt(doc: unknown, path: string, value: unknown, mode: "add" | "replace" | "remove") {
  if (path === "") return mode === "remove" ? undefined : value;
  const parts = path.split("/").slice(1).map(decodeToken);
  const last = parts.pop()!;
  let parent: unknown = doc;
  for (const p of parts) {
    parent = Array.isArray(parent) ? parent[Number(p)] : (parent as Record<string, unknown>)[p];
  }
  if (Array.isArray(parent)) {
    const arr = parent as unknown[];
    const idx = last === "-" ? arr.length : Number(last);
    if (mode === "remove") arr.splice(idx, 1);
    else if (mode === "replace") arr[idx] = value;
    else arr.splice(idx, 0, value);
  } else if (parent && typeof parent === "object") {
    const obj = parent as Record<string, unknown>;
    if (mode === "remove") delete obj[last];
    else obj[last] = value;
  }
  return doc;
}

function applyJsonPatch(target: unknown, patch: PatchOp[]): unknown {
  let doc = JSON.parse(JSON.stringify(target));
  for (const op of patch) {
    if (op.op === "add") doc = setAt(doc, op.path, op.value, "add");
    else if (op.op === "replace") doc = setAt(doc, op.path, op.value, "replace");
    else if (op.op === "remove") doc = setAt(doc, op.path, null, "remove");
    else if (op.op === "copy" && op.from !== undefined) doc = setAt(doc, op.path, getAt(doc, op.from), "add");
    else if (op.op === "move" && op.from !== undefined) {
      const v = getAt(doc, op.from);
      doc = setAt(doc, op.from, null, "remove");
      doc = setAt(doc, op.path, v, "add");
    } else if (op.op === "test") {
      const got = JSON.stringify(getAt(doc, op.path));
      if (got !== JSON.stringify(op.value)) throw new Error(`test failed at ${op.path}`);
    } else throw new Error(`unsupported op: ${op.op}`);
  }
  return doc;
}

const TARGET = `{ "name": "Ada", "age": 30, "tags": ["admin", "editor"] }`;
const MERGE = `{ "age": 31, "tags": null, "email": "ada@example.com" }`;
const PATCH = `[
  { "op": "replace", "path": "/age", "value": 31 },
  { "op": "add",     "path": "/email", "value": "ada@example.com" },
  { "op": "remove",  "path": "/tags" }
]`;

export default function JsonMerge() {
  const [mode, setMode] = useState<Mode>("merge-patch");
  const [target, setTarget] = useDraft("json-merge", "target", TARGET);
  const [patch, setPatch] = useDraft("json-merge", "patch", MERGE);

  const result = useMemo(() => {
    try {
      const t = JSON.parse(target);
      const p = JSON.parse(patch);
      const out = mode === "merge-patch" ? applyMergePatch(t, p) : applyJsonPatch(t, p);
      return JSON.stringify(out, null, 2);
    } catch (e) {
      return e instanceof Error ? `// ${e.message}` : "// error";
    }
  }, [target, patch, mode]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setPatch(m === "merge-patch" ? MERGE : PATCH);
  };

  return (
    <ToolShell
      title="JSON Merge / Patch"
      description="Apply RFC 7396 merge patches or RFC 6902 JSON patches."
      about={
        <>
          <strong>Merge Patch (RFC 7396)</strong> is shallow-recursive: object keys merge, <code>null</code> deletes a key,
          arrays/primitives replace wholesale. <strong>JSON Patch (RFC 6902)</strong> is an array of explicit operations:
          <code> add / remove / replace / move / copy / test</code> against JSON Pointer paths. Use merge for "diff-like"
          updates and JSON Patch when you need precise control or atomic semantics.
        </>
      }
      actions={<Button size="sm" variant="outline" onClick={() => copyToClipboard(result)}><Copy /> Copy result</Button>}
    >
      <div className="mb-3 flex gap-2">
        <Button size="sm" variant={mode === "merge-patch" ? "default" : "outline"} onClick={() => switchMode("merge-patch")}>Merge Patch (7396)</Button>
        <Button size="sm" variant={mode === "json-patch" ? "default" : "outline"} onClick={() => switchMode("json-patch")}>JSON Patch (6902)</Button>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div><Label>Target</Label><Textarea value={target} onChange={(e) => setTarget(e.target.value)} className="mt-1 min-h-[300px]" /></div>
        <div><Label>Patch</Label><Textarea value={patch} onChange={(e) => setPatch(e.target.value)} className="mt-1 min-h-[300px]" /></div>
        <div><Label>Result</Label><Textarea value={result} readOnly className="mt-1 min-h-[300px]" /></div>
      </div>
    </ToolShell>
  );
}
