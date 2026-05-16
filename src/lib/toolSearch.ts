import { type Tool } from "@/tools/registry";

const aliasBySlug: Record<string, string[]> = {
  timestamp: ["epoch", "unix", "date", "timezone"],
  jwt: ["token", "claims", "decode"],
  "jwt-verify": ["token", "claims", "signature", "jws", "secret"],
  "jwt-jwk": ["pem", "jwk", "key", "thumbprint"],
  "json-repair": ["json5", "fix", "trailing comma", "comments"],
  "openapi-mock": ["swagger", "mock", "sample", "schema"],
  graphql: ["gql", "query", "variables"],
  cert: ["certificate", "pem", "x509", "tls", "ssl"],
  request: ["curl", "fetch", "http", "postman"],
  "html-sanitize": ["xss", "dompurify", "preview"],
  mermaid: ["diagram", "flowchart", "sequence"],
};

function compact(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function score(haystack: string, query: string) {
  if (!query) return 1;
  const h = haystack.toLowerCase();
  const q = query.toLowerCase();
  if (h.includes(q)) return 100 - h.indexOf(q);
  const hc = compact(h);
  const qc = compact(q);
  if (hc.includes(qc)) return 60;
  let pos = 0;
  for (const ch of qc) {
    pos = hc.indexOf(ch, pos);
    if (pos === -1) return 0;
    pos += 1;
  }
  return 20;
}

export function searchableText(tool: Tool) {
  return [tool.title, tool.short, tool.slug, tool.category, ...(tool.tags ?? []), ...(aliasBySlug[tool.slug] ?? [])].join(" ");
}

export function searchTools(query: string, list: Tool[] = []) {
  const q = query.trim();
  if (!q) return list;
  return list
    .map((tool) => ({ tool, score: score(searchableText(tool), q) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.tool.title.localeCompare(b.tool.title))
    .map((item) => item.tool);
}
