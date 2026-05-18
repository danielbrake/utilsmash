// Pass payloads between tools. Source writes; target reads-and-clears.
// Uses sessionStorage so it doesn't persist across tabs.

const KEY = "utilsmash:handoff";

export interface Handoff {
  toSlug: string;
  field?: string;
  value: string;
}

export function sendHandoff(toSlug: string, value: string, field?: string) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ toSlug, value, field } satisfies Handoff));
  } catch { /* quota or disabled */ }
}

export function consumeHandoff(forSlug: string): Handoff | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Handoff;
    if (data.toSlug !== forSlug) return null;
    sessionStorage.removeItem(KEY);
    return data;
  } catch {
    return null;
  }
}
