// {{var}} substitution against an environment + optional ad-hoc vars from a
// pre-request script. Unknown vars are left as-is so the user sees them in the
// preview rather than silently empty.

export type VarMap = Record<string, string>;

const PATTERN = /\{\{\s*([\w.-]+)\s*\}\}/g;

export function substitute(text: string, vars: VarMap): string {
  return text.replace(PATTERN, (m, name) => (name in vars ? vars[name] : m));
}

export function collectVars(...sources: VarMap[]): VarMap {
  return Object.assign({}, ...sources);
}

export function findUnresolved(text: string, vars: VarMap): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(PATTERN)) if (!(m[1] in vars)) out.add(m[1]);
  return [...out];
}
