import { JSONPath } from "jsonpath-plus";
import type { Assertion, AssertionResult, Auth, Body, Header, Param, RequestSpec, RunResult } from "./apiTypes";
import { substitute, type VarMap } from "./apiEnv";

function subParam(p: Param[], vars: VarMap): [string, string][] {
  return p.filter((x) => x.enabled && x.key).map((x) => [substitute(x.key, vars), substitute(x.value, vars)]);
}

function subHeader(h: Header[], vars: VarMap): [string, string][] {
  return h.filter((x) => x.enabled && x.key).map((x) => [substitute(x.key, vars), substitute(x.value, vars)]);
}

function buildAuth(auth: Auth, vars: VarMap): { headers: [string, string][]; query: [string, string][] } {
  switch (auth.kind) {
    case "bearer": {
      const t = substitute(auth.token, vars);
      return t ? { headers: [["Authorization", `Bearer ${t}`]], query: [] } : { headers: [], query: [] };
    }
    case "basic": {
      const u = substitute(auth.username, vars);
      const p = substitute(auth.password, vars);
      return { headers: [["Authorization", "Basic " + btoa(`${u}:${p}`)]], query: [] };
    }
    case "apikey": {
      const k = substitute(auth.key, vars);
      const v = substitute(auth.value, vars);
      if (!k) return { headers: [], query: [] };
      return auth.in === "header"
        ? { headers: [[k, v]], query: [] }
        : { headers: [], query: [[k, v]] };
    }
    default:
      return { headers: [], query: [] };
  }
}

function buildBody(body: Body, vars: VarMap): { body: BodyInit | null; contentType: string | null; preview: string | null } {
  switch (body.mode) {
    case "none":
      return { body: null, contentType: null, preview: null };
    case "raw": {
      const t = substitute(body.raw, vars);
      return { body: t, contentType: body.contentType || null, preview: t };
    }
    case "json": {
      const t = substitute(body.raw, vars);
      return { body: t, contentType: "application/json", preview: t };
    }
    case "form-urlencoded": {
      const fd = new URLSearchParams();
      const lines: string[] = [];
      for (const it of body.items) {
        if (!it.enabled || !it.key) continue;
        const k = substitute(it.key, vars);
        const v = substitute(it.value, vars);
        fd.append(k, v);
        lines.push(`${k}=${v}`);
      }
      return { body: fd.toString(), contentType: "application/x-www-form-urlencoded", preview: lines.join("&") };
    }
    case "form-data": {
      const fd = new FormData();
      const lines: string[] = [];
      for (const it of body.items) {
        if (!it.enabled || !it.key) continue;
        const k = substitute(it.key, vars);
        const v = substitute(it.value, vars);
        fd.append(k, v);
        lines.push(`${k}: ${v}`);
      }
      return { body: fd, contentType: null, preview: lines.join("\n") };
    }
    case "graphql": {
      const q = substitute(body.query, vars);
      let variables: unknown = {};
      try { variables = body.variables.trim() ? JSON.parse(substitute(body.variables, vars)) : {}; } catch { variables = {}; }
      const payload = JSON.stringify({ query: q, variables });
      return { body: payload, contentType: "application/json", preview: payload };
    }
  }
}

function buildUrl(base: string, params: [string, string][]): string {
  const subbed = base.trim();
  if (!params.length) return subbed;
  const sep = subbed.includes("?") ? "&" : "?";
  const qs = params.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&");
  return `${subbed}${sep}${qs}`;
}

// Tiny Postman-like sandbox. The script may:
//   pm.variables.set(k, v) — add an ad-hoc var for this run
//   pm.env.set(k, v)       — alias for variables.set
//   pm.headers.set(k, v)   — add/override a request header
// Anything else is a no-op surfaced as a script error.
export interface ScriptContext {
  extraVars: VarMap;
  extraHeaders: [string, string][];
  log: string[];
  error: string | null;
}

export function runPreScript(script: string, vars: VarMap): ScriptContext {
  const ctx: ScriptContext = { extraVars: {}, extraHeaders: [], log: [], error: null };
  if (!script.trim()) return ctx;
  const pm = {
    variables: { set: (k: string, v: unknown) => { ctx.extraVars[k] = String(v); }, get: (k: string) => vars[k] ?? ctx.extraVars[k] },
    env: { set: (k: string, v: unknown) => { ctx.extraVars[k] = String(v); }, get: (k: string) => vars[k] ?? ctx.extraVars[k] },
    headers: { set: (k: string, v: unknown) => { ctx.extraHeaders.push([k, String(v)]); } },
  };
  const console = { log: (...args: unknown[]) => { ctx.log.push(args.map(String).join(" ")); } };
  try {
    // eslint-disable-next-line no-new-func
    new Function("pm", "console", script)(pm, console);
  } catch (e) {
    ctx.error = e instanceof Error ? e.message : "Script error";
  }
  return ctx;
}

function evaluateAssertions(result: RunResult, assertions: Assertion[]): AssertionResult[] {
  const out: AssertionResult[] = [];
  if (!result.response) {
    for (const a of assertions) out.push({ id: a.id, pass: false, label: describe(a), detail: "No response" });
    return out;
  }
  const { response, ms } = result;
  let parsed: unknown = null;
  let parsedOk = false;
  if (response.bodyKind === "json") {
    try { parsed = JSON.parse(response.body); parsedOk = true; } catch { /* leave unparsed */ }
  }
  for (const a of assertions) {
    const label = describe(a);
    switch (a.kind) {
      case "status-eq":
        out.push({ id: a.id, pass: response.status === a.value, label, detail: `got ${response.status}` });
        break;
      case "status-in-range":
        out.push({ id: a.id, pass: response.status >= a.min && response.status <= a.max, label, detail: `got ${response.status}` });
        break;
      case "header-exists": {
        const found = response.headers.some(([k]) => k.toLowerCase() === a.name.toLowerCase());
        out.push({ id: a.id, pass: found, label });
        break;
      }
      case "header-eq": {
        const v = response.headers.find(([k]) => k.toLowerCase() === a.name.toLowerCase())?.[1] ?? "";
        out.push({ id: a.id, pass: v === a.value, label, detail: `got "${v}"` });
        break;
      }
      case "jsonpath-exists": {
        if (!parsedOk) { out.push({ id: a.id, pass: false, label, detail: "Body is not JSON" }); break; }
        const r = JSONPath({ path: a.path, json: parsed as object, wrap: true }) as unknown[];
        out.push({ id: a.id, pass: r.length > 0, label, detail: `${r.length} match(es)` });
        break;
      }
      case "jsonpath-eq": {
        if (!parsedOk) { out.push({ id: a.id, pass: false, label, detail: "Body is not JSON" }); break; }
        const r = JSONPath({ path: a.path, json: parsed as object, wrap: true }) as unknown[];
        const got = r[0];
        const expected = a.value;
        let parsedExpected: unknown = expected;
        try { parsedExpected = JSON.parse(expected); } catch { /* compare as string */ }
        const pass = JSON.stringify(got) === JSON.stringify(parsedExpected);
        out.push({ id: a.id, pass, label, detail: `got ${JSON.stringify(got)}` });
        break;
      }
      case "response-time-lt":
        out.push({ id: a.id, pass: ms < a.ms, label, detail: `${ms} ms` });
        break;
      case "body-contains":
        out.push({ id: a.id, pass: response.body.includes(a.substring), label });
        break;
    }
  }
  return out;
}

export function describe(a: Assertion): string {
  switch (a.kind) {
    case "status-eq": return `status == ${a.value}`;
    case "status-in-range": return `status in ${a.min}..${a.max}`;
    case "header-exists": return `header "${a.name}" exists`;
    case "header-eq": return `header "${a.name}" == "${a.value}"`;
    case "jsonpath-exists": return `JSONPath ${a.path} exists`;
    case "jsonpath-eq": return `JSONPath ${a.path} == ${a.value}`;
    case "response-time-lt": return `response time < ${a.ms} ms`;
    case "body-contains": return `body contains "${a.substring}"`;
  }
}

export interface ExecOptions {
  signal?: AbortSignal;
}

export async function executeRequest(spec: RequestSpec, envVars: VarMap, opts: ExecOptions = {}): Promise<RunResult> {
  const t = performance.now();
  const pre = runPreScript(spec.preScript, envVars);
  if (pre.error) {
    const result: RunResult = {
      ok: false,
      ms: Math.round(performance.now() - t),
      request: { method: spec.method, url: substitute(spec.url, envVars), headers: [], body: null },
      assertions: [],
      error: `Pre-script error: ${pre.error}`,
    };
    result.assertions = evaluateAssertions(result, spec.assertions);
    return result;
  }
  const vars: VarMap = { ...envVars, ...pre.extraVars };
  const params = subParam(spec.params, vars);
  const headers = subHeader(spec.headers, vars);
  const authBits = buildAuth(spec.auth, vars);
  const bodyBits = buildBody(spec.body, vars);

  const finalUrl = buildUrl(substitute(spec.url, vars), [...params, ...authBits.query]);
  const finalHeaders: [string, string][] = [];
  const seen = new Set<string>();
  const pushHeader = (k: string, v: string) => {
    const lc = k.toLowerCase();
    if (!seen.has(lc)) { seen.add(lc); finalHeaders.push([k, v]); }
  };
  for (const [k, v] of headers) pushHeader(k, v);
  for (const [k, v] of authBits.headers) pushHeader(k, v);
  for (const [k, v] of pre.extraHeaders) pushHeader(k, v);
  if (bodyBits.contentType && !seen.has("content-type")) pushHeader("Content-Type", bodyBits.contentType);

  const result: RunResult = {
    ok: false,
    ms: 0,
    request: { method: spec.method, url: finalUrl, headers: finalHeaders, body: bodyBits.preview },
    assertions: [],
  };

  try {
    const init: RequestInit = {
      method: spec.method,
      headers: Object.fromEntries(finalHeaders),
      signal: opts.signal,
    };
    if (spec.method !== "GET" && spec.method !== "HEAD" && bodyBits.body !== null) init.body = bodyBits.body;

    const res = await fetch(finalUrl, init);
    const text = await res.text();
    const headerArr: [string, string][] = [];
    res.headers.forEach((v, k) => headerArr.push([k, v]));
    let kind: "json" | "text" = "text";
    let display = text;
    if (/^application\/(json|.*\+json)/.test(res.headers.get("content-type") ?? "")) {
      try { display = JSON.stringify(JSON.parse(text), null, 2); kind = "json"; } catch { /* keep raw */ }
    }
    result.response = {
      status: res.status,
      statusText: res.statusText,
      headers: headerArr,
      body: display,
      bodyKind: kind,
      size: text.length,
    };
    result.ok = res.ok;
  } catch (e) {
    result.error = e instanceof Error ? e.message : "Request failed";
  }

  result.ms = Math.round(performance.now() - t);
  result.assertions = evaluateAssertions(result, spec.assertions);
  return result;
}
