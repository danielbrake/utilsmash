import { useMemo } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useUrlState } from "@/lib/urlState";
import { ShareLinkButton } from "@/components/ShareLinkButton";
import { HistoryDropdown } from "@/components/HistoryDropdown";

const EXPLAIN: { re: RegExp; text: string }[] = [
  { re: /\\d/, text: "\\d — any digit (0-9)" },
  { re: /\\D/, text: "\\D — any non-digit" },
  { re: /\\w/, text: "\\w — word character [A-Za-z0-9_]" },
  { re: /\\W/, text: "\\W — non-word character" },
  { re: /\\s/, text: "\\s — whitespace" },
  { re: /\\S/, text: "\\S — non-whitespace" },
  { re: /\\b/, text: "\\b — word boundary" },
  { re: /\^/, text: "^ — start of line" },
  { re: /\$/, text: "$ — end of line" },
  { re: /\./, text: ". — any character (except newline)" },
  { re: /\*/, text: "* — 0 or more (greedy)" },
  { re: /\+/, text: "+ — 1 or more (greedy)" },
  { re: /\?/, text: "? — 0 or 1, or non-greedy modifier" },
  { re: /\|/, text: "| — alternation (OR)" },
  { re: /\(\?:/, text: "(?:…) — non-capturing group" },
  { re: /\(\?=/, text: "(?=…) — positive lookahead" },
  { re: /\(\?!/, text: "(?!…) — negative lookahead" },
  { re: /\(/, text: "(…) — capturing group" },
  { re: /\[/, text: "[…] — character class" },
  { re: /\{\d+(,\d*)?\}/, text: "{n,m} — quantifier" },
];

function explain(pattern: string): string[] {
  const found = new Set<string>();
  for (const e of EXPLAIN) if (e.re.test(pattern)) found.add(e.text);
  return [...found];
}

export default function RegexTester() {
  const [pattern, setPattern] = useUrlState("p", "\\b([A-Z][a-z]+)\\s(\\w+)");
  const [flags, setFlags] = useUrlState("f", "g");
  const [text, setText] = useUrlState(
    "t",
    "Alice met Bob in Seattle. Carol stayed home. Then Daniel arrived."
  );
  const [replacement, setReplacement] = useUrlState("r", "$2, $1");

  const result = useMemo(() => {
    try {
      const re = new RegExp(pattern, flags);
      const matches: { match: string; index: number; groups: string[]; named: Record<string, string> }[] = [];
      if (flags.includes("g")) {
        for (const m of text.matchAll(re)) {
          matches.push({ match: m[0], index: m.index ?? 0, groups: m.slice(1), named: m.groups ?? {} });
        }
      } else {
        const m = text.match(re);
        if (m) matches.push({ match: m[0], index: m.index ?? 0, groups: m.slice(1), named: m.groups ?? {} });
      }
      return { matches, replaced: text.replace(re, replacement), error: null as string | null };
    } catch (e) {
      return { matches: [], replaced: "", error: e instanceof Error ? e.message : "Invalid regex" };
    }
  }, [pattern, flags, replacement, text]);

  const highlighted = useMemo(() => {
    if (result.error || result.matches.length === 0) return text;
    const parts: { t: string; hit: boolean }[] = [];
    let last = 0;
    for (const m of result.matches) {
      if (m.index > last) parts.push({ t: text.slice(last, m.index), hit: false });
      parts.push({ t: m.match, hit: true });
      last = m.index + m.match.length;
    }
    if (last < text.length) parts.push({ t: text.slice(last), hit: false });
    return parts;
  }, [text, result]);

  const explanations = explain(pattern);

  return (
    <ToolShell
      title="Regex Tester"
      description="Test regular expressions against sample text and read what each token means."
      about={
        <>
          This is JavaScript regex — flavor matters. <code>\\b</code> word boundaries follow ASCII rules unless you
          opt into Unicode mode (<code>u</code> flag). Common flags: <code>g</code> all matches, <code>i</code>
          case-insensitive, <code>m</code> multi-line (^/$ at line breaks), <code>s</code> dot matches newline,
          <code> u</code> Unicode-aware, <code>y</code> sticky.
        </>
      }
      actions={
        <>
          <HistoryDropdown slug="regex" field="pattern" current={pattern} onPick={(v) => setPattern(v)} label="Saved" />
          <ShareLinkButton />
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[260px] flex-1">
            <Label>Pattern</Label>
            <Input value={pattern} onChange={(e) => setPattern(e.target.value)} className="mt-1 font-mono-editor" />
          </div>
          <div className="w-24">
            <Label>Flags</Label>
            <Input value={flags} onChange={(e) => setFlags(e.target.value)} className="mt-1 font-mono-editor" />
          </div>
        </div>
        {result.error && <div className="text-sm text-destructive">{result.error}</div>}

        <div>
          <Label>Test string</Label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[140px]" />
        </div>
        <div>
          <Label>Replacement preview</Label>
          <div className="mt-1 grid grid-cols-1 gap-3 lg:grid-cols-[240px_1fr]">
            <Input value={replacement} onChange={(e) => setReplacement(e.target.value)} className="font-mono-editor" />
            <div className="min-h-9 rounded-md border bg-card p-2 font-mono-editor text-xs">{result.replaced || <span className="text-muted-foreground">No replacement preview.</span>}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <Label>Highlighted</Label>
            <div className="mt-1 min-h-[120px] whitespace-pre-wrap rounded-md border bg-card p-3 font-mono-editor leading-6">
              {Array.isArray(highlighted)
                ? highlighted.map((p, i) =>
                    p.hit ? (
                      <mark key={i} className="rounded bg-primary/30 px-0.5 text-foreground">
                        {p.t}
                      </mark>
                    ) : (
                      <span key={i}>{p.t}</span>
                    )
                  )
                : highlighted}
            </div>
          </div>
          <div>
            <Label>Matches ({result.matches.length})</Label>
            <div className="mt-1 max-h-64 overflow-auto rounded-md border bg-card p-3 text-xs">
              {result.matches.length === 0 ? (
                <div className="text-muted-foreground">No matches.</div>
              ) : (
                <ol className="space-y-2">
                  {result.matches.map((m, i) => (
                    <li key={i} className="font-mono-editor">
                      <div>
                        <span className="text-muted-foreground">#{i + 1} @ {m.index}: </span>
                        <span className="text-primary">{m.match}</span>
                      </div>
                      {m.groups.map((g, j) => (
                        <div key={j} className="pl-4 text-muted-foreground">
                          group {j + 1}: <span className="text-foreground">{g}</span>
                        </div>
                      ))}
                      {Object.entries(m.named).map(([name, value]) => (
                        <div key={name} className="pl-4 text-muted-foreground">
                          {name}: <span className="text-foreground">{value}</span>
                        </div>
                      ))}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>

        <div>
          <Label>Explanation</Label>
          <ul className="mt-1 space-y-1 rounded-md border bg-card p-3 text-sm">
            {explanations.length === 0 ? (
              <li className="text-muted-foreground">No special tokens detected.</li>
            ) : (
              explanations.map((e) => <li key={e}>{e}</li>)
            )}
          </ul>
        </div>
      </div>
    </ToolShell>
  );
}
