import { useMemo } from "react";
import { parse, print } from "graphql";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDraft } from "@/lib/drafts";

const QUERY = `query User($id: ID!) {
  user(id: $id) {
    id
    name
  }
}`;

export default function GraphQlLite() {
  const [query, setQuery] = useDraft("graphql", "query", QUERY);
  const [variables, setVariables] = useDraft("graphql", "vars", '{\n  "id": "123"\n}');
  const result = useMemo(() => {
    try {
      const ast = parse(query);
      return { formatted: print(ast), errors: [] as string[] };
    } catch (e) {
      return { formatted: "", errors: [e instanceof Error ? e.message : "Invalid GraphQL"] };
    }
  }, [query]);
  const body = useMemo(() => {
    try {
      return JSON.stringify({ query: result.formatted || query, variables: JSON.parse(variables || "{}") }, null, 2);
    } catch {
      return "Variables must be valid JSON.";
    }
  }, [query, result.formatted, variables]);

  return (
    <ToolShell title="GraphQL Playground Lite" description="Format GraphQL and build a request body without sending anything.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <div><Label>Query</Label><Textarea value={query} onChange={(e) => setQuery(e.target.value)} className="mt-1 min-h-[260px] font-mono-editor" /></div>
          <div><Label>Variables JSON</Label><Textarea value={variables} onChange={(e) => setVariables(e.target.value)} className="mt-1 min-h-[160px] font-mono-editor" /></div>
        </div>
        <div className="space-y-3">
          <div><Label>Formatted</Label><Textarea value={result.formatted} readOnly className="mt-1 min-h-[260px] font-mono-editor" /></div>
          <div><Label>POST body</Label><Textarea value={result.errors[0] ?? body} readOnly className="mt-1 min-h-[160px] font-mono-editor" /></div>
        </div>
      </div>
    </ToolShell>
  );
}
