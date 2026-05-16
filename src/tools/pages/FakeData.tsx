import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard, downloadText } from "@/lib/utils";
import { Copy, Download, RefreshCw } from "lucide-react";

const FIRSTS = ["Ada", "Bob", "Carol", "Diego", "Elena", "Farrah", "Gus", "Hana", "Iris", "Jin", "Kara", "Leo", "Mia", "Noah", "Omar", "Priya", "Quinn", "Rafa", "Sage", "Tomo", "Uma", "Vera", "Wren", "Xian", "Yuki", "Zara"];
const LASTS = ["Adams", "Brown", "Chen", "Diaz", "Evans", "Fang", "Gupta", "Hudson", "Ito", "Jones", "Khan", "Lopez", "Mori", "Novak", "Ortiz", "Patel", "Quinn", "Reyes", "Singh", "Tran"];
const DOMAINS = ["example.com", "mail.test", "corp.dev", "internal.local", "biz.io"];
const CITIES = ["Seattle", "Portland", "Boise", "Austin", "Denver", "Chicago", "Boston", "Atlanta", "Brooklyn", "Phoenix"];
const STATES = ["WA", "OR", "ID", "TX", "CO", "IL", "MA", "GA", "NY", "AZ"];
const STREETS = ["Maple", "Oak", "Pine", "Cedar", "Elm", "Birch", "Willow"];
const COMPANIES = ["Acme", "Globex", "Initech", "Umbrella", "Hooli", "Stark", "Wayne", "Tyrell", "Aperture"];
const SUFFIX = ["Inc", "LLC", "Co", "Labs", "Group", "Systems"];

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const int = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

function gen(field: string): string {
  switch (field) {
    case "id": return String(int(1, 1_000_000));
    case "uuid": return crypto.randomUUID();
    case "firstName": return pick(FIRSTS);
    case "lastName": return pick(LASTS);
    case "name": return `${pick(FIRSTS)} ${pick(LASTS)}`;
    case "email": return `${pick(FIRSTS).toLowerCase()}.${pick(LASTS).toLowerCase()}@${pick(DOMAINS)}`;
    case "username": return `${pick(FIRSTS).toLowerCase()}${int(1, 999)}`;
    case "phone": return `${int(200, 999)}-${int(200, 999)}-${int(1000, 9999)}`;
    case "city": return pick(CITIES);
    case "state": return pick(STATES);
    case "street": return `${int(1, 9999)} ${pick(STREETS)} St`;
    case "zip": return String(int(10000, 99999));
    case "company": return `${pick(COMPANIES)} ${pick(SUFFIX)}`;
    case "age": return String(int(18, 80));
    case "bool": return Math.random() < 0.5 ? "true" : "false";
    case "date": {
      const d = new Date(Date.now() - int(0, 1000) * 86400_000);
      return d.toISOString().slice(0, 10);
    }
    case "iso": return new Date(Date.now() - int(0, 1000) * 86400_000).toISOString();
    default: return "";
  }
}

const FIELDS = ["id", "uuid", "firstName", "lastName", "name", "email", "username", "phone", "city", "state", "street", "zip", "company", "age", "bool", "date", "iso"] as const;

export default function FakeData() {
  const [schema, setSchema] = useState("id, name, email, city, state, age");
  const [count, setCount] = useState(20);
  const [format, setFormat] = useState<"json" | "csv" | "sql">("json");
  const [tick, setTick] = useState(0);

  const fields = useMemo(() => schema.split(",").map((f) => f.trim()).filter(Boolean), [schema]);

  const rows = useMemo(() => {
    void tick;
    return Array.from({ length: count }, () => Object.fromEntries(fields.map((f) => [f, gen(f)])));
  }, [fields, count, tick]);

  const output = useMemo(() => {
    if (format === "json") return JSON.stringify(rows, null, 2);
    if (format === "csv") {
      const head = fields.join(",");
      const body = rows.map((r) => fields.map((f) => {
        const v = String(r[f] ?? "");
        return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
      }).join(",")).join("\n");
      return head + "\n" + body;
    }
    const head = `INSERT INTO data (${fields.join(", ")}) VALUES`;
    const body = rows.map((r) => "(" + fields.map((f) => `'${String(r[f] ?? "").replace(/'/g, "''")}'`).join(", ") + ")").join(",\n");
    return head + "\n" + body + ";";
  }, [rows, fields, format]);

  return (
    <ToolShell
      title="Fake Data Generator"
      description="Generate synthetic records — names, emails, addresses, dates."
      about={
        <>
          Synthetic but plausible — names and locations are sampled from short, US-skewed lists. Don&apos;t use these
          for legal documents or anywhere uniqueness matters across runs. For production-quality fake data with
          locales and deterministic seeds, swap in <code>@faker-js/faker</code>.
        </>
      }
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw /> Re-roll</Button>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(output)}><Copy /> Copy</Button>
          <Button size="sm" variant="outline" onClick={() => downloadText(`fake.${format}`, output)}><Download /> Save</Button>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[280px]">
          <Label>Fields (comma-separated)</Label>
          <Input value={schema} onChange={(e) => setSchema(e.target.value)} className="mt-1 font-mono-editor" />
        </div>
        <div className="w-28">
          <Label>Rows</Label>
          <Input type="number" value={count} onChange={(e) => setCount(Math.min(10000, Math.max(1, Number(e.target.value) || 1)))} className="mt-1" />
        </div>
        <div>
          <Label>Format</Label>
          <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
            <option>json</option><option>csv</option><option>sql</option>
          </select>
        </div>
      </div>
      <div className="mb-2 flex flex-wrap gap-1 text-xs">
        {FIELDS.map((f) => (
          <button key={f} onClick={() => setSchema((s) => s + (s.trim() ? ", " : "") + f)} className="rounded border px-2 py-0.5 font-mono-editor hover:bg-accent">
            {f}
          </button>
        ))}
      </div>
      <Textarea value={output} readOnly className="min-h-[400px]" />
    </ToolShell>
  );
}
