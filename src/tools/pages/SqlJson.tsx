import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { useDraft } from "@/lib/drafts";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy } from "lucide-react";

interface SqlOptions {
  table: string;
  dialect: "postgres" | "mysql" | "sqlite";
  ddl: boolean;
}

function inferSqlType(value: unknown, dialect: string): string {
  if (value === null || value === undefined) return dialect === "postgres" ? "TEXT" : "TEXT";
  if (typeof value === "boolean") return dialect === "postgres" ? "BOOLEAN" : "TINYINT";
  if (typeof value === "number") return Number.isInteger(value) ? (dialect === "postgres" ? "BIGINT" : "BIGINT") : (dialect === "postgres" ? "DOUBLE PRECISION" : "DOUBLE");
  if (typeof value === "string") {
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) return "TIMESTAMP";
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return "DATE";
    return dialect === "postgres" ? "TEXT" : "VARCHAR(255)";
  }
  return dialect === "postgres" ? "JSONB" : "JSON";
}

function quoteIdent(name: string, dialect: string): string {
  if (dialect === "mysql") return `\`${name.replace(/`/g, "``")}\``;
  return `"${name.replace(/"/g, '""')}"`;
}

function quoteVal(v: unknown): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  if (typeof v === "object") return `'${JSON.stringify(v).replace(/'/g, "''")}'`;
  return `'${String(v).replace(/'/g, "''")}'`;
}

function rowsToSql(rows: Record<string, unknown>[], opts: SqlOptions): string {
  if (rows.length === 0) return "-- no rows";
  const cols = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const lines: string[] = [];
  if (opts.ddl) {
    const types = cols.map((c) => {
      const sample = rows.find((r) => r[c] !== undefined && r[c] !== null)?.[c];
      return `  ${quoteIdent(c, opts.dialect)} ${inferSqlType(sample, opts.dialect)}`;
    });
    lines.push(`CREATE TABLE ${quoteIdent(opts.table, opts.dialect)} (`);
    lines.push(types.join(",\n"));
    lines.push(");", "");
  }
  lines.push(`INSERT INTO ${quoteIdent(opts.table, opts.dialect)} (${cols.map((c) => quoteIdent(c, opts.dialect)).join(", ")}) VALUES`);
  lines.push(rows.map((r) => "  (" + cols.map((c) => quoteVal(r[c])).join(", ") + ")").join(",\n") + ";");
  return lines.join("\n");
}

function sqlToJson(sql: string): string {
  // Minimal INSERT-only parser. Supports: INSERT INTO t (cols...) VALUES (...), (...);
  const m = sql.match(/INSERT\s+INTO\s+["`]?(\w+)["`]?\s*\(([^)]+)\)\s*VALUES\s*([\s\S]+?);?\s*$/i);
  if (!m) throw new Error("Only single INSERT INTO ... VALUES (...) statements are recognized.");
  const cols = m[2].split(",").map((c) => c.trim().replace(/^["`]|["`]$/g, ""));
  const valuesPart = m[3];
  const rows: Record<string, unknown>[] = [];
  // tokenize (...), (...)
  let depth = 0, buf = "", inStr = false, strCh = "";
  const groups: string[] = [];
  for (let i = 0; i < valuesPart.length; i++) {
    const c = valuesPart[i];
    if (inStr) {
      buf += c;
      if (c === strCh && valuesPart[i - 1] !== "\\") inStr = false;
    } else if (c === "'" || c === '"') { inStr = true; strCh = c; buf += c; }
    else if (c === "(") { if (depth === 0) buf = ""; depth++; }
    else if (c === ")") { depth--; if (depth === 0) groups.push(buf); else buf += c; }
    else if (depth > 0) buf += c;
  }
  for (const g of groups) {
    // split top-level commas
    const parts: string[] = [];
    let d = 0, q = false, qc = "", cur = "";
    for (let i = 0; i < g.length; i++) {
      const c = g[i];
      if (q) { cur += c; if (c === qc && g[i - 1] !== "\\") q = false; }
      else if (c === "'" || c === '"') { q = true; qc = c; cur += c; }
      else if (c === "(") { d++; cur += c; }
      else if (c === ")") { d--; cur += c; }
      else if (c === "," && d === 0) { parts.push(cur.trim()); cur = ""; }
      else cur += c;
    }
    if (cur.trim()) parts.push(cur.trim());
    const row: Record<string, unknown> = {};
    parts.forEach((raw, i) => {
      const v = raw.toUpperCase() === "NULL" ? null :
        raw.toUpperCase() === "TRUE" ? true :
        raw.toUpperCase() === "FALSE" ? false :
        /^-?\d+(\.\d+)?$/.test(raw) ? Number(raw) :
        raw.startsWith("'") ? raw.slice(1, -1).replace(/''/g, "'") :
        raw.startsWith('"') ? raw.slice(1, -1).replace(/""/g, '"') :
        raw;
      row[cols[i]] = v;
    });
    rows.push(row);
  }
  return JSON.stringify(rows, null, 2);
}

const SAMPLE_JSON = `[
  { "id": 1, "name": "Ada", "email": "ada@example.com", "active": true },
  { "id": 2, "name": "Bob", "email": "bob@example.com", "active": false }
]`;

export default function SqlJson() {
  const [mode, setMode] = useState<"json→sql" | "sql→json">("json→sql");
  const [json, setJson] = useDraft("sql-json", "json", SAMPLE_JSON);
  const [sql, setSql] = useDraft("sql-json", "sql", "");
  const [opts, setOpts] = useState<SqlOptions>({ table: "users", dialect: "postgres", ddl: true });

  const output = useMemo(() => {
    try {
      if (mode === "json→sql") {
        const rows = JSON.parse(json);
        if (!Array.isArray(rows)) throw new Error("Expected an array of row objects");
        return rowsToSql(rows, opts);
      }
      return sqlToJson(sql);
    } catch (e) {
      return e instanceof Error ? `-- ${e.message}` : "-- error";
    }
  }, [mode, json, sql, opts]);

  return (
    <ToolShell
      title="JSON ↔ SQL"
      description="Convert a JSON array to INSERT (and optional CREATE TABLE), or parse an INSERT into JSON rows."
      about={
        <>
          JSON → SQL infers types from the first non-null value per column. Nested objects become <code>JSONB</code>
          (Postgres) / <code>JSON</code> (MySQL/SQLite). SQL → JSON parses one <code>INSERT ... VALUES (...)</code>
          statement; multi-statement scripts and CSV/COPY aren&apos;t supported. Always inspect generated SQL before
          running it.
        </>
      }
      actions={<Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}><Copy /> Copy</Button>}
    >
      <div className="mb-3 flex flex-wrap items-end gap-2">
        <Button size="sm" variant={mode === "json→sql" ? "default" : "outline"} onClick={() => setMode("json→sql")}>JSON → SQL</Button>
        <Button size="sm" variant={mode === "sql→json" ? "default" : "outline"} onClick={() => setMode("sql→json")}>SQL → JSON</Button>
        {mode === "json→sql" && (
          <>
            <div><Label>Table</Label><Input value={opts.table} onChange={(e) => setOpts({ ...opts, table: e.target.value })} className="mt-1 w-40" /></div>
            <div>
              <Label>Dialect</Label>
              <select value={opts.dialect} onChange={(e) => setOpts({ ...opts, dialect: e.target.value as SqlOptions["dialect"] })} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
                <option value="postgres">postgres</option><option value="mysql">mysql</option><option value="sqlite">sqlite</option>
              </select>
            </div>
            <label className="mb-2 inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={opts.ddl} onChange={(e) => setOpts({ ...opts, ddl: e.target.checked })} /> include CREATE TABLE</label>
          </>
        )}
      </div>
      <div className="grid h-[calc(100vh-16rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>{mode === "json→sql" ? "JSON rows" : "SQL"}</Label>
          {mode === "json→sql"
            ? <Textarea value={json} onChange={(e) => setJson(e.target.value)} className="flex-1 resize-none" />
            : <Textarea value={sql} onChange={(e) => setSql(e.target.value)} className="flex-1 resize-none" placeholder="INSERT INTO users (id, name) VALUES (1, 'Ada'), (2, 'Bob');" />
          }
        </div>
        <div className="flex flex-col gap-2">
          <Label>{mode === "json→sql" ? "SQL" : "JSON"}</Label>
          <Textarea value={output} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
