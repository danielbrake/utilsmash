import { useEffect, useMemo, useRef, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ChevronDown, ChevronRight, Plus, Trash2, Upload, Download, Play, FolderPlus, FilePlus, Eye, EyeOff, Save } from "lucide-react";
import { apiStore } from "@/lib/apiStore";
import { sendHandoff, consumeHandoff } from "@/lib/handoff";
import { executeRequest } from "@/lib/apiExec";
import { importPostman, importCurl, importHar, importOpenApi } from "@/lib/apiImport";
import { exportPostman } from "@/lib/apiExport";
import { downloadText } from "@/lib/utils";
import type { Collection, EnvVar, Environment, Folder, RunResult, SavedRequest } from "@/lib/apiTypes";
import { emptyCollection, emptyEnvironment, emptyFolder, emptySpec, newId } from "@/lib/apiTypes";

const SLUG = "api-collections";

// ─── Tree node helpers ─────────────────────────────────────────────────────

type Path = number[]; // path of folder indices into root.folders; empty = root
interface CollectionHandoff {
  request?: SavedRequest;
  collectionId?: string;
  folderPath?: Path;
}

function getFolder(root: Folder, path: Path): Folder {
  let f = root;
  for (const idx of path) f = f.folders[idx];
  return f;
}

function withFolderEdit(root: Folder, path: Path, fn: (f: Folder) => Folder): Folder {
  if (path.length === 0) return fn(root);
  const head = path[0];
  const rest = path.slice(1);
  return {
    ...root,
    folders: root.folders.map((f, i) => (i === head ? withFolderEdit(f, rest, fn) : f)),
  };
}

function pathExists(root: Folder, path: Path): boolean {
  let f = root;
  for (const idx of path) {
    if (!f.folders[idx]) return false;
    f = f.folders[idx];
  }
  return true;
}

// ─── Environment editor ────────────────────────────────────────────────────

function EnvironmentEditor({ env, onChange }: { env: Environment; onChange: (e: Environment) => void }) {
  const [show, setShow] = useState<Record<number, boolean>>({});
  const update = (i: number, patch: Partial<EnvVar>) => {
    const vars = env.vars.map((v, idx) => (idx === i ? { ...v, ...patch } : v));
    onChange({ ...env, vars });
  };
  const remove = (i: number) => onChange({ ...env, vars: env.vars.filter((_, idx) => idx !== i) });
  const add = () => onChange({ ...env, vars: [...env.vars, { key: "", value: "", secret: false }] });
  return (
    <div className="space-y-2">
      <Input value={env.name} onChange={(e) => onChange({ ...env, name: e.target.value })} className="h-8 font-medium" />
      <div className="space-y-1">
        {env.vars.length === 0 && (
          <div className="rounded border border-dashed p-3 text-center text-xs text-muted-foreground">
            No variables yet.
          </div>
        )}
        {env.vars.map((v, i) => (
          <div key={i} className="flex items-center gap-1">
            <Input value={v.key} onChange={(e) => update(i, { key: e.target.value })} placeholder="key" className="h-8 flex-1 font-mono-editor text-xs" />
            <Input
              type={v.secret && !show[i] ? "password" : "text"}
              value={v.value}
              onChange={(e) => update(i, { value: e.target.value })}
              placeholder="value"
              className="h-8 flex-[2] font-mono-editor text-xs"
            />
            <label className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <input type="checkbox" checked={v.secret} onChange={(e) => update(i, { secret: e.target.checked })} className="h-3 w-3" />
              secret
            </label>
            {v.secret && (
              <button onClick={() => setShow((s) => ({ ...s, [i]: !s[i] }))} className="rounded p-1 text-muted-foreground hover:bg-accent" title={show[i] ? "Hide" : "Show"}>
                {show[i] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            )}
            <button onClick={() => remove(i)} className="rounded p-1 text-muted-foreground hover:bg-accent" title="Remove">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <Button size="sm" variant="outline" onClick={add}><Plus /> Add var</Button>
      </div>
    </div>
  );
}

// ─── Folder tree ───────────────────────────────────────────────────────────

interface FolderTreeProps {
  folder: Folder;
  path: Path;
  expanded: Set<string>;
  toggle: (key: string) => void;
  onOpenRequest: (path: Path, request: SavedRequest) => void;
  onAddFolder: (path: Path) => void;
  onAddRequest: (path: Path) => void;
  onRunFolder: (path: Path) => void;
  onDelete: (path: Path, target: { kind: "folder"; index: number } | { kind: "request"; index: number }) => void;
  onRename: (path: Path, target: { kind: "folder"; index: number } | { kind: "request"; index: number }, name: string) => void;
  onRenameSelf?: (path: Path, name: string) => void;
  depth?: number;
}
function FolderTree(props: FolderTreeProps) {
  const { folder, path, expanded, toggle, onOpenRequest, onAddFolder, onAddRequest, onRunFolder, onDelete, onRename, onRenameSelf, depth = 0 } = props;
  const key = path.join(".") || "root";
  const isOpen = expanded.has(key);
  return (
    <div>
      <div className="group flex items-center gap-1 rounded px-1 py-0.5 hover:bg-accent/60">
        <button onClick={() => toggle(key)} className="text-muted-foreground">
          {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </button>
        {depth === 0 || !onRenameSelf ? (
          <span className="text-sm font-medium">{folder.name}</span>
        ) : (
          <input
            value={folder.name}
            onChange={(e) => onRenameSelf(path, e.target.value)}
            className="h-6 flex-1 rounded border-0 bg-transparent px-1 text-sm font-medium focus:bg-background focus:outline focus:outline-1"
          />
        )}
        <div className="ml-auto flex items-center gap-0.5 opacity-0 group-hover:opacity-100">
          <button onClick={() => onAddRequest(path)} className="rounded p-1 hover:bg-accent" title="Add request">
            <FilePlus className="h-3 w-3" />
          </button>
          <button onClick={() => onAddFolder(path)} className="rounded p-1 hover:bg-accent" title="Add folder">
            <FolderPlus className="h-3 w-3" />
          </button>
          <button onClick={() => onRunFolder(path)} className="rounded p-1 hover:bg-accent" title="Run folder">
            <Play className="h-3 w-3" />
          </button>
        </div>
      </div>
      {isOpen && (
        <div className="ml-3 border-l pl-2">
          {folder.folders.map((f, i) => (
            <div key={f.id} className="group/folder relative">
              <FolderTree
                {...props}
                folder={f}
                path={[...path, i]}
                depth={depth + 1}
                onRenameSelf={(p, n) => onRename(path, { kind: "folder", index: i }, n)}
              />
              <button
                onClick={() => onDelete(path, { kind: "folder", index: i })}
                className="absolute right-1 top-1 hidden rounded p-1 text-muted-foreground hover:bg-accent group-hover/folder:inline-flex"
                title="Delete folder"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
          {folder.requests.map((r, i) => (
            <div key={r.id} className="group/req flex items-center gap-1 rounded px-1 py-0.5 hover:bg-accent/60">
              <span className="ml-3 rounded bg-muted px-1.5 py-0.5 font-mono-editor text-[10px]">{r.spec.method}</span>
              <button onClick={() => onOpenRequest(path, r)} className="flex-1 truncate text-left text-sm">
                {r.name}
              </button>
              <button onClick={() => onDelete(path, { kind: "request", index: i })} className="rounded p-1 text-muted-foreground opacity-0 hover:bg-accent group-hover/req:opacity-100" title="Delete">
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
          {folder.folders.length === 0 && folder.requests.length === 0 && (
            <div className="ml-3 py-1 text-[11px] text-muted-foreground">Empty</div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Run grid ──────────────────────────────────────────────────────────────
interface RunRow {
  name: string;
  iteration: number;
  result: RunResult;
}

function RunGrid({ rows }: { rows: RunRow[] }) {
  if (rows.length === 0) return null;
  return (
    <div className="overflow-x-auto rounded border">
      <table className="w-full text-xs">
        <thead className="bg-muted">
          <tr>
            <th className="px-2 py-1 text-left">Request</th>
            <th className="px-2 py-1 text-left">Iter</th>
            <th className="px-2 py-1 text-left">Status</th>
            <th className="px-2 py-1 text-left">Time</th>
            <th className="px-2 py-1 text-left">Assertions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const failed = row.result.assertions.filter((a) => !a.pass).length;
            const passed = row.result.assertions.length - failed;
            const ok = row.result.response && row.result.response.status < 400 && failed === 0;
            return (
              <tr key={i} className={ok ? "" : "bg-red-500/5"}>
                <td className="px-2 py-1 font-medium">{row.name}</td>
                <td className="px-2 py-1 text-muted-foreground">{row.iteration}</td>
                <td className="px-2 py-1">{row.result.response?.status ?? "—"}</td>
                <td className="px-2 py-1">{row.result.ms} ms</td>
                <td className="px-2 py-1">
                  <span className="text-emerald-300">{passed}✓</span>
                  {failed > 0 && <span className="ml-1 text-red-300">{failed}✗</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────

export default function ApiCollections() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [envs, setEnvs] = useState<Environment[]>([]);
  const [activeEnvId, setActiveEnvId] = useState<string | null>(null);
  const [selectedColId, setSelectedColId] = useState<string | null>(null);
  const [selectedEnvId, setSelectedEnvId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["root"]));
  const [importDialogText, setImportDialogText] = useState<{ kind: "postman" | "curl" | "har" | "openapi"; text: string; folderPath: Path | null } | null>(null);
  const [runRows, setRunRows] = useState<RunRow[]>([]);
  const [runBusy, setRunBusy] = useState(false);
  const [datasetText, setDatasetText] = useState("");
  const [pendingHandoff, setPendingHandoff] = useState<CollectionHandoff | null>(null);
  const [loaded, setLoaded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const refresh = async () => {
    const [cols, envList, activeId] = await Promise.all([apiStore.listCollections(), apiStore.listEnvironments(), apiStore.getActiveEnvId()]);
    setCollections(cols);
    setEnvs(envList);
    setActiveEnvId(activeId);
    if (!selectedColId && cols[0]) setSelectedColId(cols[0].id);
    if (!selectedEnvId && envList[0]) setSelectedEnvId(envList[0].id);
    setLoaded(true);
  };

  useEffect(() => {
    refresh();
    const h = consumeHandoff(SLUG);
    if (!h) return;
    try {
      setPendingHandoff(JSON.parse(h.value) as CollectionHandoff);
    } catch { /* ignore */ }
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, []);

  // Handle handoff from Workbench (save a request)
  useEffect(() => {
    if (!loaded || !pendingHandoff?.request) return;
    const payload = pendingHandoff;
    setPendingHandoff(null);
    (async () => {
        let target =
          collections.find((c) => c.id === payload.collectionId) ??
          collections.find((c) => findRequestById(c.root, payload.request!.id)) ??
          collections.find((c) => c.id === selectedColId) ??
          null;
        if (!target) {
          target = emptyCollection("Saved from Workbench");
          await apiStore.saveCollection(target);
        }
        // Replace if existing id, else append
        const existing = findRequestById(target.root, payload.request!.id);
        if (existing) {
          const updated = { ...target, root: replaceRequest(target.root, payload.request!) };
          await apiStore.saveCollection(updated);
        } else {
          const path = payload.folderPath && pathExists(target.root, payload.folderPath) ? payload.folderPath : [];
          const updated = {
            ...target,
            root: withFolderEdit(target.root, path, (f) => ({ ...f, requests: [...f.requests, payload.request!] })),
          };
          await apiStore.saveCollection(updated);
        }
        setSelectedColId(target.id);
        await refresh();
      })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, pendingHandoff, collections.length]);

  const selectedCol = collections.find((c) => c.id === selectedColId) ?? null;
  const selectedEnv = envs.find((e) => e.id === selectedEnvId) ?? null;

  const toggleExpand = (key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const newCollection = async () => {
    const name = prompt("Collection name:", "New collection");
    if (!name) return;
    const c = emptyCollection(name);
    c.root.name = name;
    await apiStore.saveCollection(c);
    setSelectedColId(c.id);
    await refresh();
  };

  const newEnvironment = async () => {
    const name = prompt("Environment name:", "New environment");
    if (!name) return;
    const e = emptyEnvironment(name);
    await apiStore.saveEnvironment(e);
    setSelectedEnvId(e.id);
    await refresh();
  };

  const saveCurrentEnv = async () => {
    if (!selectedEnv) return;
    await apiStore.saveEnvironment(selectedEnv);
    await refresh();
  };

  const deleteEnv = async () => {
    if (!selectedEnv) return;
    if (!confirm(`Delete environment "${selectedEnv.name}"?`)) return;
    await apiStore.deleteEnvironment(selectedEnv.id);
    if (activeEnvId === selectedEnv.id) await apiStore.setActiveEnvId(null);
    setSelectedEnvId(null);
    await refresh();
  };

  const setActiveEnv = async (id: string | null) => {
    setActiveEnvId(id);
    await apiStore.setActiveEnvId(id);
  };

  const deleteCollection = async () => {
    if (!selectedCol) return;
    if (!confirm(`Delete collection "${selectedCol.name}"?`)) return;
    await apiStore.deleteCollection(selectedCol.id);
    setSelectedColId(null);
    await refresh();
  };

  const exportCol = () => {
    if (!selectedCol) return;
    downloadText(`${selectedCol.name}.postman_collection.json`, exportPostman(selectedCol), "application/json");
  };

  const onFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lower = file.name.toLowerCase();
    try {
      let col: Collection;
      if (lower.endsWith(".har")) col = importHar(text);
      else {
        const parsed = JSON.parse(text);
        if (parsed?.info?.schema?.includes("postman")) col = importPostman(text);
        else if (parsed?.log?.entries) col = importHar(text);
        else if (parsed?.openapi || parsed?.swagger) col = importOpenApi(text);
        else if (parsed?.info?.name) col = importPostman(text);
        else throw new Error("Unrecognized file format");
      }
      await apiStore.saveCollection(col);
      setSelectedColId(col.id);
      await refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Import failed");
    } finally {
      e.target.value = "";
    }
  };

  const editCol = async (mut: (root: Folder) => Folder) => {
    if (!selectedCol) return;
    const next: Collection = { ...selectedCol, root: mut(selectedCol.root) };
    await apiStore.saveCollection(next);
    setCollections((prev) => prev.map((c) => (c.id === next.id ? next : c)));
  };

  const onAddFolder = (path: Path) =>
    editCol((root) => withFolderEdit(root, path, (f) => ({ ...f, folders: [...f.folders, emptyFolder("New folder")] })));

  const onAddRequest = (path: Path) =>
    editCol((root) => withFolderEdit(root, path, (f) => ({ ...f, requests: [...f.requests, { id: newId(), name: "New request", spec: emptySpec() }] })));

  const onDelete = (path: Path, target: { kind: "folder"; index: number } | { kind: "request"; index: number }) =>
    editCol((root) =>
      withFolderEdit(root, path, (f) =>
        target.kind === "folder"
          ? { ...f, folders: f.folders.filter((_, i) => i !== target.index) }
          : { ...f, requests: f.requests.filter((_, i) => i !== target.index) }
      )
    );

  const onRename = (parentPath: Path, target: { kind: "folder"; index: number } | { kind: "request"; index: number }, name: string) =>
    editCol((root) =>
      withFolderEdit(root, parentPath, (f) =>
        target.kind === "folder"
          ? { ...f, folders: f.folders.map((g, i) => (i === target.index ? { ...g, name } : g)) }
          : { ...f, requests: f.requests.map((r, i) => (i === target.index ? { ...r, name } : r)) }
      )
    );

  const renameRoot = (name: string) => editCol((root) => ({ ...root, name }));

  const openRequest = (path: Path, request: SavedRequest) => {
    sendHandoff("api-workbench", JSON.stringify({ request, collectionId: selectedCol?.id, folderPath: path }));
    window.location.hash = "#/tools/api-workbench";
  };

  const onRunFolder = async (path: Path) => {
    if (!selectedCol) return;
    const f = getFolder(selectedCol.root, path);
    const envVars: Record<string, string> = {};
    const activeEnv = envs.find((e) => e.id === activeEnvId);
    if (activeEnv) for (const v of activeEnv.vars) envVars[v.key] = v.value;
    let dataset: Record<string, string>[] = [{}];
    if (datasetText.trim()) {
      try { dataset = parseDataset(datasetText); }
      catch (e) { alert(`Dataset parse error: ${e instanceof Error ? e.message : "invalid"}`); return; }
    }
    setRunBusy(true);
    setRunRows([]);
    const all = flattenRequests(f);
    try {
      for (let iter = 0; iter < dataset.length; iter++) {
        const iterVars = { ...envVars, ...dataset[iter] };
        for (const { path: rp, request } of all) {
          const result = await executeRequest(request.spec, iterVars);
          setRunRows((prev) => [...prev, { name: `${rp.join(" / ")}${rp.length ? " / " : ""}${request.name}`, iteration: iter, result }]);
        }
      }
    } finally {
      setRunBusy(false);
    }
  };

  return (
    <ToolShell
      title="API Collections"
      description="Save requests, group them in folders, and run them with environment variables."
      about={
        <>
          Collections and environments live in your browser's IndexedDB. Use the Workbench's "Save to Collection" button to add
          a request, or import an existing Postman / OpenAPI / HAR / curl. Export back to Postman v2.1 for sharing.
        </>
      }
      actions={
        <div className="flex items-center gap-2">
          <input ref={fileInputRef} type="file" accept=".json,.har" onChange={onFileImport} className="hidden" />
          <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}><Upload /> Import file</Button>
          <Button size="sm" variant="outline" onClick={() => setImportDialogText({ kind: "curl", text: "", folderPath: [] })}>Import curl</Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-4">
          <div className="rounded-md border bg-card p-2">
            <div className="flex items-center justify-between px-1 py-1">
              <Label>Collections</Label>
              <Button size="sm" variant="ghost" onClick={newCollection}><Plus /></Button>
            </div>
            {collections.length === 0 && (
              <div className="rounded border border-dashed p-3 text-center text-xs text-muted-foreground">
                No collections. Create one or import a file.
              </div>
            )}
            <ul className="space-y-0.5">
              {collections.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setSelectedColId(c.id)}
                    className={"w-full truncate rounded px-2 py-1 text-left text-sm " + (selectedColId === c.id ? "bg-accent" : "hover:bg-accent/50")}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-md border bg-card p-2">
            <div className="flex items-center justify-between px-1 py-1">
              <Label>Environments</Label>
              <Button size="sm" variant="ghost" onClick={newEnvironment}><Plus /></Button>
            </div>
            {envs.length === 0 && (
              <div className="rounded border border-dashed p-3 text-center text-xs text-muted-foreground">
                No environments yet.
              </div>
            )}
            <ul className="space-y-0.5">
              {envs.map((e) => (
                <li key={e.id} className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedEnvId(e.id)}
                    className={"flex-1 truncate rounded px-2 py-1 text-left text-sm " + (selectedEnvId === e.id ? "bg-accent" : "hover:bg-accent/50")}
                  >
                    {e.name}
                  </button>
                  <label className="text-[11px] text-muted-foreground" title="Set active">
                    <input
                      type="radio"
                      name="activeEnv"
                      checked={activeEnvId === e.id}
                      onChange={() => setActiveEnv(e.id)}
                      className="h-3 w-3"
                    />
                  </label>
                </li>
              ))}
            </ul>
            {activeEnvId && (
              <button onClick={() => setActiveEnv(null)} className="mt-1 w-full rounded px-2 py-1 text-[11px] text-muted-foreground hover:bg-accent">
                Clear active environment
              </button>
            )}
          </div>
        </aside>

        <section>
          <Tabs defaultValue="collection">
            <TabsList>
              <TabsTrigger value="collection" disabled={!selectedCol}>Collection</TabsTrigger>
              <TabsTrigger value="environment" disabled={!selectedEnv}>Environment</TabsTrigger>
              <TabsTrigger value="runner">Runner</TabsTrigger>
            </TabsList>

            <TabsContent value="collection">
              {selectedCol ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Input
                      value={selectedCol.name}
                      onChange={(e) => {
                        const name = e.target.value;
                        setCollections((prev) => prev.map((c) => c.id === selectedCol.id ? { ...c, name, root: { ...c.root, name } } : c));
                      }}
                      onBlur={(e) => renameRoot(e.target.value)}
                      className="h-8 flex-1 font-medium"
                    />
                    <Button size="sm" variant="outline" onClick={exportCol}><Download /> Export Postman</Button>
                    <Button size="sm" variant="destructive" onClick={deleteCollection}><Trash2 /> Delete</Button>
                  </div>
                  <div className="rounded-md border bg-card p-2">
                    <FolderTree
                      folder={selectedCol.root}
                      path={[]}
                      expanded={expanded}
                      toggle={toggleExpand}
                      onOpenRequest={openRequest}
                      onAddFolder={onAddFolder}
                      onAddRequest={onAddRequest}
                      onRunFolder={onRunFolder}
                      onDelete={onDelete}
                      onRename={onRename}
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded border border-dashed p-6 text-center text-sm text-muted-foreground">
                  Pick or create a collection.
                </div>
              )}
            </TabsContent>

            <TabsContent value="environment">
              {selectedEnv ? (
                <div className="space-y-3">
                  <EnvironmentEditor
                    env={selectedEnv}
                    onChange={(e) => setEnvs((prev) => prev.map((x) => (x.id === e.id ? e : x)))}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={saveCurrentEnv}><Save /> Save</Button>
                    <Button size="sm" variant="destructive" onClick={deleteEnv}><Trash2 /> Delete</Button>
                  </div>
                </div>
              ) : (
                <div className="rounded border border-dashed p-6 text-center text-sm text-muted-foreground">
                  Pick or create an environment.
                </div>
              )}
            </TabsContent>

            <TabsContent value="runner">
              <div className="space-y-3">
                <div>
                  <Label>Dataset (optional, JSON array of {"{ key: value }"} or CSV)</Label>
                  <Textarea
                    value={datasetText}
                    onChange={(e) => setDatasetText(e.target.value)}
                    placeholder={'[\n  { "id": "1" },\n  { "id": "2" }\n]\n\n— or CSV —\nid,name\n1,Ada\n2,Linus'}
                    className="mt-1 min-h-[120px]"
                  />
                  <div className="mt-1 text-[11px] text-muted-foreground">
                    Each row becomes one iteration. Row keys are available as {`{{var}}`} substitutions, layered over the active environment.
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Click the ▶ icon next to any folder in the Collection tree to run it{runBusy ? " — running…" : ""}.
                </div>
                <RunGrid rows={runRows} />
              </div>
            </TabsContent>
          </Tabs>
        </section>
      </div>

      {importDialogText && (
        <ImportCurlDialog
          state={importDialogText}
          onClose={() => setImportDialogText(null)}
          onImport={async (text) => {
            try {
              const spec = importCurl(text);
              if (!selectedCol) {
                const c = emptyCollection("curl Imports");
                c.root.requests.push({ id: newId(), name: `${spec.method} ${spec.url}`, spec });
                await apiStore.saveCollection(c);
                setSelectedColId(c.id);
              } else {
                const updated: Collection = {
                  ...selectedCol,
                  root: { ...selectedCol.root, requests: [...selectedCol.root.requests, { id: newId(), name: `${spec.method} ${spec.url}`, spec }] },
                };
                await apiStore.saveCollection(updated);
              }
              await refresh();
              setImportDialogText(null);
            } catch (err) {
              alert(err instanceof Error ? err.message : "Import failed");
            }
          }}
        />
      )}
    </ToolShell>
  );
}

function ImportCurlDialog({ state, onClose, onImport }: {
  state: { kind: "postman" | "curl" | "har" | "openapi"; text: string; folderPath: Path | null };
  onClose: () => void;
  onImport: (text: string) => void;
}) {
  const [text, setText] = useState(state.text);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-2xl rounded-lg border bg-card p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="mb-2 text-sm font-semibold">Import curl</h3>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="curl 'https://api.example.com/users' -H 'authorization: Bearer x'"
          className="min-h-[200px]"
        />
        <div className="mt-3 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onImport(text)} disabled={!text.trim()}>Import</Button>
        </div>
      </div>
    </div>
  );
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function flattenRequests(folder: Folder, prefix: string[] = []): { path: string[]; request: SavedRequest }[] {
  const here = folder.requests.map((r) => ({ path: prefix, request: r }));
  const nested = folder.folders.flatMap((f) => flattenRequests(f, [...prefix, f.name]));
  return [...here, ...nested];
}

function findRequestById(folder: Folder, id: string): SavedRequest | null {
  for (const r of folder.requests) if (r.id === id) return r;
  for (const f of folder.folders) {
    const hit = findRequestById(f, id);
    if (hit) return hit;
  }
  return null;
}

function replaceRequest(folder: Folder, request: SavedRequest): Folder {
  let replaced = false;
  const requests = folder.requests.map((r) => {
    if (r.id === request.id) { replaced = true; return request; }
    return r;
  });
  if (replaced) return { ...folder, requests };
  return { ...folder, folders: folder.folders.map((f) => replaceRequest(f, request)) };
}

function parseDataset(text: string): Record<string, string>[] {
  const trimmed = text.trim();
  if (trimmed.startsWith("[")) {
    const arr = JSON.parse(trimmed) as Record<string, unknown>[];
    return arr.map((row) => {
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(row)) out[k] = String(v);
      return out;
    });
  }
  // CSV
  const lines = trimmed.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) throw new Error("CSV needs a header row plus at least one data row");
  const headers = splitCsv(lines[0]);
  return lines.slice(1).map((line) => {
    const cells = splitCsv(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = cells[i] ?? ""; });
    return row;
  });
}

function splitCsv(line: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < line.length) {
    if (line[i] === '"') {
      let buf = "";
      i++;
      while (i < line.length) {
        if (line[i] === '"' && line[i + 1] === '"') { buf += '"'; i += 2; }
        else if (line[i] === '"') { i++; break; }
        else buf += line[i++];
      }
      out.push(buf);
      if (line[i] === ",") i++;
    } else {
      let buf = "";
      while (i < line.length && line[i] !== ",") buf += line[i++];
      out.push(buf.trim());
      if (line[i] === ",") i++;
    }
  }
  return out;
}
