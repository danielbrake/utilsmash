import { useMemo, useState } from "react";
import { format } from "sql-formatter";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { useDraft } from "@/lib/drafts";
import { HistoryDropdown } from "@/components/HistoryDropdown";
import { Copy } from "lucide-react";

const SAMPLE = `select u.id,u.name,count(o.id) as orders from users u left join orders o on o.user_id=u.id where u.created_at>='2025-01-01' group by u.id,u.name having count(o.id)>0 order by orders desc limit 50;`;

const DIALECTS = ["sql", "postgresql", "mysql", "sqlite", "bigquery", "redshift", "snowflake"] as const;

export default function SqlFormatter() {
  const [text, setText] = useDraft("sql", "input", SAMPLE);
  const [dialect, setDialect] = useState<(typeof DIALECTS)[number]>("postgresql");
  const [tabWidth, setTabWidth] = useState(2);

  const out = useMemo(() => {
    try {
      return format(text, { language: dialect, tabWidth, keywordCase: "upper" });
    } catch (e) {
      return e instanceof Error ? `-- ${e.message}` : "-- error";
    }
  }, [text, dialect, tabWidth]);

  return (
    <ToolShell
      title="SQL Formatter"
      description="Pretty-print queries across common dialects."
      actions={
        <>
          <select
            value={dialect}
            onChange={(e) => setDialect(e.target.value as (typeof DIALECTS)[number])}
            className="h-8 rounded-md border bg-background px-2 text-xs"
          >
            {DIALECTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={tabWidth}
            onChange={(e) => setTabWidth(Number(e.target.value))}
            className="h-8 rounded-md border bg-background px-2 text-xs"
          >
            <option value={2}>2-space</option>
            <option value={4}>4-space</option>
          </select>
          <HistoryDropdown slug="sql" field="input" current={text} onPick={(v) => setText(v)} />
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(out)}>
            <Copy /> Copy
          </Button>
        </>
      }
    >
      <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Input</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="flex-1 resize-none" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Formatted</Label>
          <Textarea value={out} readOnly className="flex-1 resize-none" />
        </div>
      </div>
    </ToolShell>
  );
}
