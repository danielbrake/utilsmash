import { useCallback, useEffect, useState } from "react";

const FAV_KEY = "utilsmash:favorites";
const RECENT_KEY = "utilsmash:recent";
const MAX_RECENT = 8;

function read(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function write(key: string, value: string[]) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota / disabled */ }
}

export function useFavorites() {
  const [favs, setFavs] = useState<string[]>(() => read(FAV_KEY));

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === FAV_KEY) setFavs(read(FAV_KEY));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = useCallback((slug: string) => {
    setFavs((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      write(FAV_KEY, next);
      return next;
    });
  }, []);

  return { favorites: favs, toggle, isFav: (slug: string) => favs.includes(slug) };
}

export function useRecent() {
  const [recent, setRecent] = useState<string[]>(() => read(RECENT_KEY));

  const push = useCallback((slug: string) => {
    setRecent((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, MAX_RECENT);
      write(RECENT_KEY, next);
      return next;
    });
  }, []);

  return { recent, push };
}
