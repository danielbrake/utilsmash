# UtilSmash

A local-first suite of 105 developer utilities. Everything runs in the browser — no server, no telemetry, no data uploaded.

Press ⌘/Ctrl + K anywhere for the command palette. `g h` for home, `g s` for settings, `/` to focus the sidebar search.

## Stack
- Vite + React 18 + TypeScript
- HashRouter (deploys to any static host)
- Tailwind CSS + shadcn-style primitives (Radix UI)
- Lazy-loaded per-tool routes
- Minimal service worker for offline use (PWA)

## Develop
```
npm install
npm run dev           # http://localhost:5173
npm run build         # production build to dist/
npm run preview       # preview the build
npm run check:routes  # verify every registry slug has a matching page file
```

## Tool categories
- **API (25)**
  - *Request* — **API Workbench** (build, send, assert real HTTP requests), **API Collections** (save & run requests with environments), cURL→fetch/Axios, WebSocket, Webhook, Local Mock
  - *Spec* — OpenAPI Viewer / Mock / Snippets / Diff, GraphQL Lite, GraphQL Schema
  - *Inspect* — API Response Formatter, Header Explorer, HTTP Status, HAR Viewer, URL Parser, Cookie Parser
  - *Auth* — JWT Decoder / Verifier / Signer / JWK, OAuth Flow, OAuth PKCE, Certificate Inspector
- **Data (21)** — JSON Visualizer, JSON Repair, JSON5↔JSON, JSON Merge/Patch (7396/6902), JSON Structural Diff, JSON Schema Validator/Generator, JSON→TS/Zod, JSONPath, JSON Large Viewer, CSV→JSON, CSV↔Markdown, CSV Cleaner, TSV/Fixed-width, YAML↔JSON↔TOML, XML↔JSON+XPath, JSON↔SQL, SQL Formatter, Protobuf/Avro Viewer, Deduper, Spreadsheet Grid
- **Text & Code (23)** — Regex, Find&Replace, Diff, Git Diff, Base64, UUID/Hash, Markdown, Log Analyzer, Cron Builder, Fake Data, Case, Number Base, Unicode, ASCII Box, Escape, String Stats, Lorem, Slug, Sort, Sample, Whitespace, Pluralize, Code Snippets
- **Files (5)** — File Search, Env Compare, Bulk Renamer, ZIP Explorer, Folder Tree
- **Media (4)** — Color, CSS Box, PDF Merger, PDF Annotator
- **Storage (2)** — Code Snippets, IndexedDB Viewer
- **Time (7)** — Timestamp, Duration, Cron From English, Working Days, TZ Planner, BPM Tap, RRULE
- **Crypto (6)** — Keypair, Password, HMAC, KDF (PBKDF2/HKDF), AES-GCM, File Hash, TOTP/HOTP
- **Browser (5)** — Web Storage, Cookies, Cache Storage, Perf Info, WebRTC ICE
- **Web (2)** — Magic Bytes, HTML Sanitizer
- **Misc (4)** — QR, Barcode, Mermaid, Identicon, Ciphers

## API Workbench & Collections (Postman-style workflow)
- **Workbench** (`/tools/api-workbench`): method, URL with `{{var}}` substitution, params table, headers table, auth (None / Bearer / Basic / API-key), body editor (none / json / raw / form-data / form-urlencoded / GraphQL), constrained pre-request actions (`pm.variables.set`, `pm.headers.set`, `console.log`), assertions (status, headers, JSONPath, response time, body contains), response viewer with body / headers / assertions / request tabs, generated fetch / curl / HTTPie snippets, **Save to Collection**, **Diff response** handoff to JSON Structural Diff, **Import curl**.
- **Collections** (`/tools/api-collections`): IndexedDB-backed collection tree (folders + requests), environment editor with per-var secret masking, one active environment at a time, **Import** Postman v2.1 / OpenAPI 3.0 / HAR / curl, **Export** Postman v2.1, **Runner** — pick a folder, optionally attach a CSV or JSON-array dataset for iteration, see per-request status / time / assertion grid.

## Privacy and security
UtilSmash is local-first: tools run in the browser and do not upload data to a UtilSmash backend. Some tools persist drafts, history, snippets, API collections, or environments in localStorage / IndexedDB for the current browser profile. Treat that storage as convenient browser state, not a password manager or vault.

API Workbench pre-scripts use a constrained parser rather than arbitrary JavaScript evaluation. Imported collections, curl commands, and HAR files may still contain auth headers, cookies, or request bodies, so review them before running or sharing them.

## License
MIT. See [LICENSE](./LICENSE).

## Power-ups
- **⌘/Ctrl + K** — command palette with fuzzy search, recent tools, theme toggle
- **`g h` / `g s` / `/`** — quick keyboard nav (home / settings / focus search)
- **Favorites** — star tools in the palette or sidebar; pinned at the top of Home
- **Recents** — last 8 opened tools surface on Home and in the palette
- **Shareable URLs** — Regex Tester syncs state to the hash query string
- **Tool-to-tool handoff** — `sendHandoff()` / `consumeHandoff()` in `src/lib/handoff.ts`
- **Per-tool history** — IndexedDB-backed in `src/lib/toolHistory.ts`
- **Reusable drafts** — `useDraft("slug:field", initial)` in `src/lib/drafts.ts`
- **Drag-and-drop file zone** — `<FileDropZone>` component
- **Save to Snippets** — `saveSnippet(...)` in `src/lib/snippetSave.ts` lets any tool drop content into the Snippets organizer
- **Per-tool About drawer** — pass `about={...}` to `<ToolShell>`
- **Error boundary** — friendly fallback per route
- **Light / dark theme** — toggle in sidebar header
- **Settings** — `/settings` for export/import of local data
- **Offline** — service worker caches the shell after first load

## Adding a tool
1. Create `src/tools/pages/MyTool.tsx` exporting a default React component.
2. Register it in `src/tools/registry.ts` (slug, title, icon, category, lazy import).
3. Run `npm run check:routes` to confirm slug ↔ page consistency.
Sidebar, router, command palette, and Home pick it up automatically.

## Notes on heavy chunks
All lazy-loaded per route:
- `mermaid-parser.core` ~600 KB (Mermaid Preview)
- `cytoscape` ~434 KB (Mermaid)
- `pdf-lib` ~428 KB (PDF Merger / Annotator)
- `katex` ~258 KB (Mermaid math)
- `sql-formatter` ~263 KB (SQL Formatter)
- `@peculiar/x509` ~179 KB (Cert Inspector)
- `jsQR` baked into the QR chunk ~157 KB
