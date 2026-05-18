import { useEffect, useState } from "react";

const PREFIX = "utilsmash:draft:";
const MAX_LEN = 200_000;

export function useDraft(slug: string, field: string, initial: string) {
  const key = `${PREFIX}${slug}:${field}`;
  const [value, setValue] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ?? initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      if (value.length > MAX_LEN) return;
      if (value === initial) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch { /* quota */ }
  }, [key, value, initial]);

  const reset = () => {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
    setValue(initial);
  };

  return [value, setValue, reset] as const;
}
