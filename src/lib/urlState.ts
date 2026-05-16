import { useCallback, useEffect, useState } from "react";

// HashRouter puts both the route and its query string into window.location.hash
// (e.g. "#/tools/regex?p=foo"). Read & write from there so URL-state survives
// route changes and is actually shareable via the address bar.

function hashSearch(): URLSearchParams {
  const h = window.location.hash;
  const q = h.indexOf("?");
  return new URLSearchParams(q >= 0 ? h.slice(q + 1) : "");
}

function read(key: string): string | null {
  return hashSearch().get(key);
}

function write(key: string, value: string | null) {
  const params = hashSearch();
  if (value === null || value === "") params.delete(key);
  else params.set(key, value);
  const h = window.location.hash || "#/";
  const route = h.split("?")[0];
  const qs = params.toString();
  window.history.replaceState(null, "", route + (qs ? `?${qs}` : ""));
}

export function useUrlState(key: string, initial: string): [string, (v: string) => void] {
  const [value, setValue] = useState<string>(() => read(key) ?? initial);

  const set = useCallback(
    (v: string) => {
      setValue(v);
      write(key, v === initial ? null : v);
    },
    [key, initial]
  );

  useEffect(() => {
    const fromUrl = read(key);
    if (fromUrl !== null && fromUrl !== value) setValue(fromUrl);
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [value, set];
}
