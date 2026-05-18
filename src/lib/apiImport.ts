import type { Auth, Body, Collection, Folder, Header, Param, RequestSpec, SavedRequest } from "./apiTypes";
import { emptyFolder, emptySpec, newId } from "./apiTypes";

// ---------- Postman v2.1 ----------

interface PostmanCollection {
  info: { name: string; schema?: string };
  item: PostmanItem[];
  variable?: { key: string; value: string }[];
}
interface PostmanItem {
  name: string;
  item?: PostmanItem[];
  request?: PostmanRequest;
}
interface PostmanRequest {
  method?: string;
  url?: string | { raw?: string; query?: { key: string; value: string; disabled?: boolean }[]; host?: string[]; path?: string[] };
  header?: { key: string; value: string; disabled?: boolean }[];
  body?: {
    mode?: string;
    raw?: string;
    options?: { raw?: { language?: string } };
    urlencoded?: { key: string; value: string; disabled?: boolean }[];
    formdata?: { key: string; value: string; disabled?: boolean; type?: string }[];
    graphql?: { query: string; variables?: string };
  };
  auth?: { type: string; bearer?: { key: string; value: string }[]; basic?: { key: string; value: string }[]; apikey?: { key: string; value: string; in?: string }[] };
}

function pmUrl(u: PostmanRequest["url"]): { url: string; params: Param[] } {
  if (!u) return { url: "", params: [] };
  if (typeof u === "string") return { url: u, params: [] };
  const url = u.raw || (u.host?.join(".") ?? "") + "/" + (u.path?.join("/") ?? "");
  const baseNoQuery = url.split("?")[0];
  const params: Param[] = (u.query || []).map((q) => ({
    id: newId(), key: q.key ?? "", value: q.value ?? "", enabled: !q.disabled,
  }));
  return { url: baseNoQuery, params };
}

function pmAuth(a: PostmanRequest["auth"]): Auth {
  if (!a) return { kind: "none" };
  const kvs = (arr?: { key: string; value: string }[]) => Object.fromEntries((arr ?? []).map((x) => [x.key, x.value]));
  if (a.type === "bearer") return { kind: "bearer", token: kvs(a.bearer).token ?? "" };
  if (a.type === "basic") { const m = kvs(a.basic); return { kind: "basic", username: m.username ?? "", password: m.password ?? "" }; }
  if (a.type === "apikey") { const m = kvs(a.apikey); return { kind: "apikey", key: m.key ?? "", value: m.value ?? "", in: m.in === "query" ? "query" : "header" }; }
  return { kind: "none" };
}

function pmBody(b: PostmanRequest["body"]): Body {
  if (!b || !b.mode) return { mode: "none" };
  if (b.mode === "raw") {
    const lang = b.options?.raw?.language;
    if (lang === "json") return { mode: "json", raw: b.raw ?? "" };
    return { mode: "raw", raw: b.raw ?? "", contentType: lang ? `application/${lang}` : "" };
  }
  if (b.mode === "urlencoded") {
    return { mode: "form-urlencoded", items: (b.urlencoded ?? []).map((x) => ({ id: newId(), key: x.key ?? "", value: x.value ?? "", enabled: !x.disabled })) };
  }
  if (b.mode === "formdata") {
    return { mode: "form-data", items: (b.formdata ?? []).map((x) => ({ id: newId(), key: x.key ?? "", value: x.value ?? "", enabled: !x.disabled })) };
  }
  if (b.mode === "graphql") {
    return { mode: "graphql", query: b.graphql?.query ?? "", variables: b.graphql?.variables ?? "" };
  }
  return { mode: "none" };
}

function pmRequestToSpec(pr: PostmanRequest): RequestSpec {
  const spec = emptySpec();
  spec.method = (pr.method ?? "GET").toUpperCase();
  const u = pmUrl(pr.url);
  spec.url = u.url;
  spec.params = u.params;
  spec.headers = (pr.header ?? []).map<Header>((h) => ({ id: newId(), key: h.key, value: h.value, enabled: !h.disabled }));
  spec.auth = pmAuth(pr.auth);
  spec.body = pmBody(pr.body);
  return spec;
}

function pmItemsToFolder(items: PostmanItem[], name: string): Folder {
  const folder = emptyFolder(name);
  for (const it of items) {
    if (it.item) {
      folder.folders.push(pmItemsToFolder(it.item, it.name));
    } else if (it.request) {
      folder.requests.push({ id: newId(), name: it.name || "Untitled", spec: pmRequestToSpec(it.request) });
    }
  }
  return folder;
}

export function importPostman(text: string): Collection {
  const parsed = JSON.parse(text) as PostmanCollection;
  if (!parsed.info?.name) throw new Error("Not a Postman collection (missing info.name)");
  return {
    id: newId(),
    name: parsed.info.name,
    root: pmItemsToFolder(parsed.item ?? [], parsed.info.name),
    updatedAt: Date.now(),
  };
}

// ---------- curl ----------

function tokenize(cmd: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < cmd.length) {
    while (i < cmd.length && /\s/.test(cmd[i])) i++;
    if (i >= cmd.length) break;
    const q = cmd[i];
    if (q === "'" || q === '"') {
      i++;
      let buf = "";
      while (i < cmd.length && cmd[i] !== q) {
        if (cmd[i] === "\\" && cmd[i + 1] === q) { buf += q; i += 2; }
        else { buf += cmd[i++]; }
      }
      i++;
      out.push(buf);
    } else {
      let buf = "";
      while (i < cmd.length && !/\s/.test(cmd[i])) {
        if (cmd[i] === "\\" && cmd[i + 1] === "\n") { i += 2; }
        else buf += cmd[i++];
      }
      if (buf) out.push(buf);
    }
  }
  return out;
}

export function importCurl(text: string): RequestSpec {
  const flat = text.replace(/\\\n/g, " ").trim();
  if (!/^curl\b/i.test(flat)) throw new Error("Expected command to start with `curl`");
  const tokens = tokenize(flat).slice(1);
  const spec = emptySpec();
  spec.method = "GET";
  let body: string | null = null;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === "-X" || t === "--request") { spec.method = (tokens[++i] || "GET").toUpperCase(); }
    else if (t === "-H" || t === "--header") {
      const h = tokens[++i] || "";
      const c = h.indexOf(":");
      if (c > 0) spec.headers.push({ id: newId(), key: h.slice(0, c).trim(), value: h.slice(c + 1).trim(), enabled: true });
    } else if (t === "-d" || t === "--data" || t === "--data-raw" || t === "--data-binary") {
      body = (body ?? "") + (tokens[++i] || "");
      if (spec.method === "GET") spec.method = "POST";
    } else if (t === "-u" || t === "--user") {
      const u = tokens[++i] || "";
      const idx = u.indexOf(":");
      spec.auth = { kind: "basic", username: idx >= 0 ? u.slice(0, idx) : u, password: idx >= 0 ? u.slice(idx + 1) : "" };
    } else if (t.startsWith("-")) {
      if (tokens[i + 1] && !tokens[i + 1].startsWith("-")) i++;
    } else if (!spec.url) spec.url = t;
  }
  if (!spec.url) throw new Error("Could not find URL");
  // Split query string out of URL into params
  const qIdx = spec.url.indexOf("?");
  if (qIdx >= 0) {
    const qs = spec.url.slice(qIdx + 1);
    spec.url = spec.url.slice(0, qIdx);
    for (const pair of qs.split("&")) {
      const eq = pair.indexOf("=");
      const key = decodeURIComponent(eq >= 0 ? pair.slice(0, eq) : pair);
      const value = decodeURIComponent(eq >= 0 ? pair.slice(eq + 1) : "");
      if (key) spec.params.push({ id: newId(), key, value, enabled: true });
    }
  }
  if (body !== null) {
    const ct = spec.headers.find((h) => h.key.toLowerCase() === "content-type")?.value ?? "";
    spec.body = ct.includes("json") ? { mode: "json", raw: body } : { mode: "raw", raw: body, contentType: ct };
  }
  return spec;
}

// ---------- HAR ----------

interface HarFile { log: { entries: HarEntry[] } }
interface HarEntry { request: HarRequest }
interface HarRequest { method: string; url: string; headers: { name: string; value: string }[]; queryString?: { name: string; value: string }[]; postData?: { mimeType?: string; text?: string } }

export function importHar(text: string): Collection {
  const har = JSON.parse(text) as HarFile;
  const folder = emptyFolder("HAR Imports");
  for (const entry of har.log?.entries ?? []) {
    const r = entry.request;
    const spec = emptySpec();
    spec.method = r.method.toUpperCase();
    const u = new URL(r.url);
    spec.url = `${u.origin}${u.pathname}`;
    for (const q of u.searchParams) spec.params.push({ id: newId(), key: q[0], value: q[1], enabled: true });
    for (const h of r.headers) {
      // Skip pseudo-headers / browser-controlled
      if (h.name.startsWith(":")) continue;
      if (/^host|cookie|content-length|user-agent|sec-/i.test(h.name)) continue;
      spec.headers.push({ id: newId(), key: h.name, value: h.value, enabled: true });
    }
    if (r.postData?.text) {
      spec.body = r.postData.mimeType?.includes("json")
        ? { mode: "json", raw: r.postData.text }
        : { mode: "raw", raw: r.postData.text, contentType: r.postData.mimeType ?? "" };
    }
    folder.requests.push({ id: newId(), name: `${spec.method} ${u.pathname}`, spec });
  }
  return { id: newId(), name: "HAR Import", root: { ...emptyFolder("HAR Import"), folders: [folder] }, updatedAt: Date.now() };
}

// ---------- OpenAPI ----------

interface OpenApiDoc {
  info?: { title?: string };
  servers?: { url: string }[];
  paths?: Record<string, Record<string, OpenApiOp>>;
}
interface OpenApiOp {
  summary?: string;
  operationId?: string;
  parameters?: { name: string; in: string; required?: boolean; schema?: { type?: string; example?: unknown } }[];
  requestBody?: { content?: Record<string, { example?: unknown; schema?: { example?: unknown } }> };
}

const HTTP_METHODS = new Set(["get", "post", "put", "patch", "delete", "head", "options"]);

export function importOpenApi(text: string): Collection {
  let doc: OpenApiDoc;
  try { doc = JSON.parse(text) as OpenApiDoc; }
  catch {
    throw new Error("OpenAPI import currently expects JSON. Convert YAML → JSON first.");
  }
  const name = doc.info?.title ?? "OpenAPI";
  const base = doc.servers?.[0]?.url ?? "";
  const root = emptyFolder(name);
  for (const [path, ops] of Object.entries(doc.paths ?? {})) {
    for (const [method, op] of Object.entries(ops)) {
      if (!HTTP_METHODS.has(method.toLowerCase())) continue;
      const spec = emptySpec();
      spec.method = method.toUpperCase();
      spec.url = `${base}${path}`;
      const params: Param[] = [];
      for (const p of op.parameters ?? []) {
        if (p.in === "query") {
          params.push({ id: newId(), key: p.name, value: String(p.schema?.example ?? ""), enabled: !!p.required });
        } else if (p.in === "header") {
          spec.headers.push({ id: newId(), key: p.name, value: String(p.schema?.example ?? ""), enabled: !!p.required });
        }
      }
      spec.params = params;
      const json = op.requestBody?.content?.["application/json"];
      if (json) {
        const sample = json.example ?? json.schema?.example;
        if (sample !== undefined) spec.body = { mode: "json", raw: JSON.stringify(sample, null, 2) };
        else spec.body = { mode: "json", raw: "{}" };
      }
      const name = op.summary || op.operationId || `${spec.method} ${path}`;
      root.requests.push({ id: newId(), name, spec });
    }
  }
  return { id: newId(), name, root, updatedAt: Date.now() };
}
