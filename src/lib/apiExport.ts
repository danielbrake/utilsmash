import type { Auth, Body, Collection, Folder, RequestSpec } from "./apiTypes";

interface PmHeader { key: string; value: string; disabled?: boolean }
interface PmBody {
  mode: string;
  raw?: string;
  options?: { raw?: { language: string } };
  urlencoded?: { key: string; value: string; disabled?: boolean }[];
  formdata?: { key: string; value: string; disabled?: boolean; type?: string }[];
  graphql?: { query: string; variables: string };
}
interface PmAuth {
  type: string;
  bearer?: { key: string; value: string; type?: string }[];
  basic?: { key: string; value: string; type?: string }[];
  apikey?: { key: string; value: string; type?: string }[];
}

function bodyToPm(b: Body): PmBody | undefined {
  switch (b.mode) {
    case "none": return undefined;
    case "json": return { mode: "raw", raw: b.raw, options: { raw: { language: "json" } } };
    case "raw": return { mode: "raw", raw: b.raw };
    case "form-urlencoded": return { mode: "urlencoded", urlencoded: b.items.map((it) => ({ key: it.key, value: it.value, disabled: !it.enabled })) };
    case "form-data": return { mode: "formdata", formdata: b.items.map((it) => ({ key: it.key, value: it.value, disabled: !it.enabled, type: "text" })) };
    case "graphql": return { mode: "graphql", graphql: { query: b.query, variables: b.variables } };
  }
}

function authToPm(a: Auth): PmAuth | undefined {
  switch (a.kind) {
    case "none": return undefined;
    case "bearer": return { type: "bearer", bearer: [{ key: "token", value: a.token, type: "string" }] };
    case "basic": return { type: "basic", basic: [{ key: "username", value: a.username, type: "string" }, { key: "password", value: a.password, type: "string" }] };
    case "apikey": return { type: "apikey", apikey: [{ key: "key", value: a.key, type: "string" }, { key: "value", value: a.value, type: "string" }, { key: "in", value: a.in, type: "string" }] };
  }
}

function specToPm(spec: RequestSpec) {
  const headers: PmHeader[] = spec.headers.map((h) => ({ key: h.key, value: h.value, disabled: !h.enabled }));
  return {
    method: spec.method,
    header: headers,
    url: {
      raw: spec.url,
      query: spec.params.map((p) => ({ key: p.key, value: p.value, disabled: !p.enabled })),
    },
    body: bodyToPm(spec.body),
    auth: authToPm(spec.auth),
  };
}

function folderToPm(f: Folder): unknown {
  return {
    name: f.name,
    item: [
      ...f.folders.map(folderToPm),
      ...f.requests.map((r) => ({ name: r.name, request: specToPm(r.spec) })),
    ],
  };
}

export function exportPostman(c: Collection): string {
  const doc = {
    info: {
      name: c.name,
      schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
      _exporter_id: "utilsmash",
    },
    item: c.root.folders.map(folderToPm).concat(
      c.root.requests.map((r) => ({ name: r.name, request: specToPm(r.spec) }))
    ),
  };
  return JSON.stringify(doc, null, 2);
}
