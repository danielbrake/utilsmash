import { lazy, type LazyExoticComponent, type ComponentType } from "react";
import {
  Braces,
  FileSpreadsheet,
  Regex,
  Binary,
  KeyRound,
  GitCompareArrows,
  FileJson,
  FileText,
  Database,
  Palette,
  Server,
  BookOpen,
  ScrollText,
  Box,
  GitBranch,
  Code2,
  Search,
  SlidersHorizontal,
  Webhook,
  Hash,
  FileStack,
  PenLine,
  Sparkles,
  PencilRuler,
  FileArchive,
  FolderTree,
  ListTree,
  Filter,
  Table2,
  HardDrive,
  FileCode,
  Crosshair,
  CheckSquare,
  Type,
  Table,
  FileSearch as FileSearchIcon,
  Clock,
  CalendarClock,
  Wand,
  CaseSensitive,
  Calculator,
  Languages,
  Box as BoxIcon,
  Quote,
  ListChecks,
  Link as LinkIcon,
  Terminal,
  ScanLine,
  Plug,
  ShieldCheck,
  FileSearch2,
  ShieldEllipsis,
  Lock,
  Fingerprint,
  QrCode,
  Barcode as BarcodeIcon,
  // additions
  GitMerge,
  Diff as DiffIcon,
  FileBadge,
  Network,
  Globe,
  Cookie as CookieIcon,
  PenTool,
  AlignLeft,
  Shuffle,
  ArrowUpDown,
  WholeWord,
  Eraser,
  Calendar,
  Music2,
  Repeat,
  ShieldQuestion,
  Image as ImageIcon,
  TimerReset,
  Smartphone,
  Cpu,
  Radio,
  Cog,
  ChartArea,
  Activity,
  Zap,
  Folders,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory =
  | "API"
  | "Data"
  | "Text & Code"
  | "Web"
  | "Files"
  | "Media"
  | "Storage"
  | "Time"
  | "Crypto"
  | "Browser"
  | "Misc";

export type ApiGroup = "Request" | "Spec" | "Inspect" | "Auth";

export interface Tool {
  slug: string;
  title: string;
  short: string;
  category: ToolCategory;
  icon: LucideIcon;
  tags?: string[];
  group?: ApiGroup;
  Component: LazyExoticComponent<ComponentType>;
}

export const tools: Tool[] = [
  // ─── Data ──────────────────────────────────────────────────────────────
  { slug: "json", title: "JSON Visualizer / Editor", short: "Pretty-print, validate, and explore JSON.", category: "Data", icon: Braces, Component: lazy(() => import("./pages/JsonVisualizer")) },
  { slug: "json-repair", title: "JSON Repair", short: "Fix common broken JSON and inspect changes.", category: "Data", icon: Sparkles, tags: ["json5", "comments", "trailing commas"], Component: lazy(() => import("./pages/JsonRepair")) },
  { slug: "json5", title: "JSON5 ↔ JSON", short: "Convert between JSON5 and strict JSON.", category: "Data", icon: FileCode, tags: ["comments", "single quotes"], Component: lazy(() => import("./pages/Json5")) },
  { slug: "json-merge", title: "JSON Merge / Patch", short: "Apply RFC 7396 or RFC 6902 patches.", category: "Data", icon: GitMerge, tags: ["7396", "6902"], Component: lazy(() => import("./pages/JsonMerge")) },
  { slug: "json-diff", title: "JSON Structural Diff", short: "Compare JSON by path, not as text.", category: "Data", icon: DiffIcon, Component: lazy(() => import("./pages/JsonStructDiff")) },
  { slug: "json-schema-gen", title: "JSON Schema Generator", short: "Infer a JSON Schema from a sample document.", category: "Data", icon: FileBadge, Component: lazy(() => import("./pages/JsonSchemaGen")) },
  { slug: "sql-json", title: "JSON ↔ SQL", short: "Rows ↔ INSERT/CREATE statements.", category: "Data", icon: Database, tags: ["postgres", "mysql"], Component: lazy(() => import("./pages/SqlJson")) },
  { slug: "tsv-fixed", title: "TSV / Fixed-Width Converter", short: "Tab-separated and fixed-width ↔ JSON.", category: "Data", icon: Table, Component: lazy(() => import("./pages/TsvFixed")) },
  { slug: "proto-avro", title: "Protobuf / Avro Viewer", short: "Inspect .proto and Avro schemas.", category: "Data", icon: FileCode, tags: ["protobuf", "avro", "schema"], Component: lazy(() => import("./pages/ProtoAvro")) },
  { slug: "csv-to-json", title: "CSV → JSON Converter", short: "Convert delimited data to JSON.", category: "Data", icon: FileSpreadsheet, Component: lazy(() => import("./pages/CsvToJson")) },
  { slug: "yaml-toml-json", title: "YAML ↔ JSON ↔ TOML", short: "Convert between common config formats.", category: "Data", icon: FileCode, Component: lazy(() => import("./pages/YamlTomlJson")) },
  { slug: "jsonpath", title: "JSONPath Playground", short: "Query JSON with JSONPath.", category: "Data", icon: Crosshair, Component: lazy(() => import("./pages/JsonPath")) },
  { slug: "json-schema", title: "JSON Schema Validator", short: "Validate data against a JSON Schema.", category: "Data", icon: CheckSquare, Component: lazy(() => import("./pages/JsonSchema")) },
  { slug: "json-to-ts", title: "JSON → TypeScript / Zod", short: "Infer TS interfaces or a Zod schema.", category: "Data", icon: Type, Component: lazy(() => import("./pages/JsonToTs")) },
  { slug: "csv-md", title: "CSV ↔ Markdown Table", short: "Round-trip CSV ↔ Markdown.", category: "Data", icon: Table, Component: lazy(() => import("./pages/CsvMarkdown")) },
  { slug: "xml-json", title: "XML ↔ JSON + XPath", short: "Convert XML to JSON and run XPath.", category: "Data", icon: FileSearchIcon, Component: lazy(() => import("./pages/XmlJson")) },
  { slug: "sql", title: "SQL Formatter", short: "Pretty-print SQL queries.", category: "Data", icon: Database, Component: lazy(() => import("./pages/SqlFormatter")) },
  { slug: "csv-clean", title: "CSV Cleaner", short: "Dedupe, trim, normalize rows.", category: "Data", icon: Sparkles, Component: lazy(() => import("./pages/CsvCleaner")) },
  { slug: "json-large", title: "JSON Large-File Explorer", short: "Virtualized viewer for big JSON arrays.", category: "Data", icon: ListTree, Component: lazy(() => import("./pages/JsonLarge")) },
  { slug: "dedupe", title: "Data Deduplicator", short: "Remove duplicate lines / rows.", category: "Data", icon: Filter, Component: lazy(() => import("./pages/Dedupe")) },
  { slug: "grid", title: "Spreadsheet Grid Editor", short: "Lite Excel-style editing.", category: "Data", icon: Table2, Component: lazy(() => import("./pages/GridEditor")) },

  // ─── Text & Code ───────────────────────────────────────────────────────
  { slug: "regex", title: "Regex Tester", short: "Test regular expressions with explanation.", category: "Text & Code", icon: Regex, Component: lazy(() => import("./pages/RegexTester")) },
  { slug: "base64", title: "Base64 Encoder / Decoder", short: "Encode and decode Base64.", category: "Text & Code", icon: Binary, Component: lazy(() => import("./pages/Base64")) },
  { slug: "diff", title: "Diff Checker", short: "Compare text or code line-by-line.", category: "Text & Code", icon: GitCompareArrows, Component: lazy(() => import("./pages/DiffChecker")) },
  { slug: "markdown", title: "Markdown Editor", short: "Write Markdown with live preview.", category: "Text & Code", icon: FileText, Component: lazy(() => import("./pages/MarkdownEditor")) },
  { slug: "log-analyzer", title: "Log File Analyzer", short: "Filter and summarize log files.", category: "Text & Code", icon: ScrollText, Component: lazy(() => import("./pages/LogAnalyzer")) },
  { slug: "git-diff", title: "Git Diff Visualizer", short: "Paste a unified diff and render it.", category: "Text & Code", icon: GitBranch, Component: lazy(() => import("./pages/GitDiff")) },
  { slug: "uuid-hash", title: "UUID / Hash Generator", short: "UUIDs, MD5, SHA-1, SHA-256, SHA-512.", category: "Text & Code", icon: Hash, Component: lazy(() => import("./pages/UuidHash")) },
  { slug: "cron", title: "Cron Builder", short: "Build cron, read in English, preview runs.", category: "Text & Code", icon: CalendarClock, Component: lazy(() => import("./pages/CronBuilder")) },
  { slug: "fake-data", title: "Fake Data Generator", short: "Names, emails, addresses, dates.", category: "Text & Code", icon: Wand, Component: lazy(() => import("./pages/FakeData")) },
  { slug: "case", title: "Text Case Converter", short: "camelCase, snake_case, kebab-case, etc.", category: "Text & Code", icon: CaseSensitive, Component: lazy(() => import("./pages/CaseConverter")) },
  { slug: "number-base", title: "Number Base Converter", short: "Binary, octal, decimal, hex (BigInt).", category: "Text & Code", icon: Calculator, Component: lazy(() => import("./pages/NumberBase")) },
  { slug: "unicode", title: "Unicode Inspector", short: "Codepoints, UTF-8 bytes, escapes.", category: "Text & Code", icon: Languages, Component: lazy(() => import("./pages/UnicodeInspector")) },
  { slug: "ascii-box", title: "ASCII Box Drawing", short: "Wrap text in Unicode box characters.", category: "Text & Code", icon: BoxIcon, Component: lazy(() => import("./pages/AsciiArt")) },
  { slug: "escape", title: "String Escape / Unescape", short: "JSON, HTML, URL, shell, regex.", category: "Text & Code", icon: Quote, Component: lazy(() => import("./pages/StringEscape")) },
  { slug: "string-stats", title: "String Statistics", short: "Char counts, word counts, frequencies.", category: "Text & Code", icon: ChartArea, Component: lazy(() => import("./pages/StringStats")) },
  { slug: "lorem", title: "Lorem Ipsum", short: "Placeholder text — words / sentences / paragraphs.", category: "Text & Code", icon: AlignLeft, Component: lazy(() => import("./pages/Lorem")) },
  { slug: "slug", title: "Slug Generator", short: "URL-safe identifiers with diacritic stripping.", category: "Text & Code", icon: LinkIcon, tags: ["url", "kebab"], Component: lazy(() => import("./pages/Slugify")) },
  { slug: "find-replace", title: "Find & Replace", short: "Regex replace with capture groups and flags.", category: "Text & Code", icon: Regex, Component: lazy(() => import("./pages/FindReplace")) },
  { slug: "sort-lines", title: "Sort / Shuffle Lines", short: "Sort, dedupe, natural-sort, shuffle.", category: "Text & Code", icon: ArrowUpDown, Component: lazy(() => import("./pages/SortLines")) },
  { slug: "sample", title: "Random Sample / Reverse", short: "Pick N lines with or without replacement.", category: "Text & Code", icon: Shuffle, Component: lazy(() => import("./pages/SampleLines")) },
  { slug: "whitespace", title: "Whitespace Normalizer", short: "Trim, BOM strip, tabs↔spaces, line endings.", category: "Text & Code", icon: Eraser, Component: lazy(() => import("./pages/Whitespace")) },
  { slug: "pluralize", title: "Pluralize / Singularize", short: "English heuristics with common irregulars.", category: "Text & Code", icon: WholeWord, Component: lazy(() => import("./pages/Pluralize")) },

  // ─── API ───────────────────────────────────────────────────────────────
  // Request
  { slug: "api-workbench", title: "API Workbench", short: "Build, send, and assert real HTTP requests.", category: "API", group: "Request", icon: Zap, tags: ["postman", "http", "fetch", "rest"], Component: lazy(() => import("./pages/ApiWorkbench")) },
  { slug: "api-collections", title: "API Collections", short: "Save requests, group them, and run with variables.", category: "API", group: "Request", icon: Folders, tags: ["postman", "collection", "environment"], Component: lazy(() => import("./pages/ApiCollections")) },
  { slug: "curl", title: "cURL → fetch / Axios", short: "Convert curl to JS.", category: "API", group: "Request", icon: Terminal, Component: lazy(() => import("./pages/CurlConvert")) },
  { slug: "ws", title: "WebSocket Tester", short: "Open a WS, send and receive.", category: "API", group: "Request", icon: Plug, Component: lazy(() => import("./pages/WebSocketTester")) },
  { slug: "webhook", title: "Webhook Tester (Simulator)", short: "Simulate webhook requests offline.", category: "API", group: "Request", icon: Webhook, Component: lazy(() => import("./pages/WebhookTester")) },
  { slug: "mock-api", title: "Local API Mock Server", short: "Simulate API responses locally.", category: "API", group: "Request", icon: Server, Component: lazy(() => import("./pages/MockApi")) },
  // Spec
  { slug: "openapi", title: "OpenAPI Viewer", short: "Browse an OpenAPI spec.", category: "API", group: "Spec", icon: BookOpen, Component: lazy(() => import("./pages/OpenApiViewer")) },
  { slug: "openapi-mock", title: "OpenAPI Mock Generator", short: "Generate sample responses from schemas.", category: "API", group: "Spec", icon: Server, tags: ["swagger", "schema", "examples"], Component: lazy(() => import("./pages/OpenApiMock")) },
  { slug: "openapi-snippets", title: "OpenAPI → Snippets", short: "Bulk-generate fetch / curl / axios calls.", category: "API", group: "Spec", icon: BookOpen, Component: lazy(() => import("./pages/OpenApiSnippets")) },
  { slug: "openapi-diff", title: "OpenAPI Diff", short: "Compare two specs — added, removed, changed.", category: "API", group: "Spec", icon: DiffIcon, Component: lazy(() => import("./pages/OpenApiDiff")) },
  { slug: "graphql", title: "GraphQL Playground Lite", short: "Format, validate, and package GraphQL requests.", category: "API", group: "Spec", icon: Braces, tags: ["gql", "query", "variables"], Component: lazy(() => import("./pages/GraphQlLite")) },
  { slug: "graphql-schema", title: "GraphQL Schema Visualizer", short: "Browse types, interfaces, enums in SDL.", category: "API", group: "Spec", icon: Braces, tags: ["gql", "sdl"], Component: lazy(() => import("./pages/GraphQlSchema")) },
  // Inspect
  { slug: "api-format", title: "API Response Formatter", short: "Paste a JSON response and format it.", category: "API", group: "Inspect", icon: FileJson, Component: lazy(() => import("./pages/ApiFormatter")) },
  { slug: "headers", title: "HTTP Header Explorer", short: "Paste headers, see what they mean.", category: "API", group: "Inspect", icon: FileSearch2, Component: lazy(() => import("./pages/HeaderExplorer")) },
  { slug: "http-status", title: "HTTP Status Codes", short: "Searchable status code reference.", category: "API", group: "Inspect", icon: ListChecks, Component: lazy(() => import("./pages/HttpStatus")) },
  { slug: "har", title: "HAR File Viewer", short: "Browse a saved network capture.", category: "API", group: "Inspect", icon: ScanLine, Component: lazy(() => import("./pages/HarViewer")) },
  { slug: "url", title: "URL Parser & Query Editor", short: "Decompose, edit, rebuild a URL.", category: "API", group: "Inspect", icon: LinkIcon, Component: lazy(() => import("./pages/UrlParser")) },
  { slug: "cookie", title: "Cookie Parser", short: "Decode Set-Cookie / Cookie headers, flag risks.", category: "API", group: "Inspect", icon: CookieIcon, Component: lazy(() => import("./pages/Cookie")) },
  // Auth
  { slug: "jwt", title: "JWT Decoder", short: "Decode JSON Web Tokens, offline.", category: "API", group: "Auth", icon: KeyRound, Component: lazy(() => import("./pages/JwtDecoder")) },
  { slug: "jwt-verify", title: "JWT Verifier", short: "Verify HS256 JWT signatures locally.", category: "API", group: "Auth", icon: ShieldCheck, tags: ["jws", "signature", "hmac"], Component: lazy(() => import("./pages/JwtVerifier")) },
  { slug: "jwt-sign", title: "JWT Signer", short: "Create signed JWTs (HS256 / RS256 / ES256).", category: "API", group: "Auth", icon: PenTool, tags: ["jws", "token"], Component: lazy(() => import("./pages/JwtSigner")) },
  { slug: "jwt-jwk", title: "JWT / JWK Converter", short: "Convert public keys to JWK and thumbprints.", category: "API", group: "Auth", icon: Fingerprint, tags: ["pem", "jwk", "key"], Component: lazy(() => import("./pages/JwtJwkConverter")) },
  { slug: "oauth", title: "OAuth 2.0 Flow Visualizer", short: "Walk through grant types.", category: "API", group: "Auth", icon: ShieldCheck, Component: lazy(() => import("./pages/OAuthFlow")) },
  { slug: "oauth-pkce", title: "OAuth State / PKCE", short: "Generate state, verifier, S256 challenge.", category: "API", group: "Auth", icon: ShieldCheck, tags: ["oauth2", "pkce"], Component: lazy(() => import("./pages/OauthPkce")) },
  { slug: "cert", title: "Certificate Inspector", short: "Inspect PEM X.509 certificates.", category: "API", group: "Auth", icon: ShieldEllipsis, tags: ["tls", "ssl", "x509", "pem"], Component: lazy(() => import("./pages/CertificateInspector")) },

  // ─── Web ───────────────────────────────────────────────────────────────
  { slug: "magic-bytes", title: "Mime / Magic-Byte Detector", short: "Detect file type from first bytes.", category: "Web", icon: Fingerprint, Component: lazy(() => import("./pages/MagicBytes")) },
  { slug: "html-sanitize", title: "HTML Sanitizer / Preview", short: "Sanitize HTML and preview safe output.", category: "Web", icon: FileCode, tags: ["xss", "dompurify"], Component: lazy(() => import("./pages/HtmlSanitizer")) },

  // ─── Files ─────────────────────────────────────────────────────────────
  { slug: "file-search", title: "Local File Search", short: "Index and search files in-browser.", category: "Files", icon: Search, Component: lazy(() => import("./pages/FileSearch")) },
  { slug: "env-compare", title: "Env Config Comparer", short: "Compare two .env files.", category: "Files", icon: SlidersHorizontal, Component: lazy(() => import("./pages/EnvCompare")) },
  { slug: "rename", title: "Bulk File Renamer", short: "Apply rules to a list of filenames.", category: "Files", icon: PencilRuler, Component: lazy(() => import("./pages/FileRenamer")) },
  { slug: "zip", title: "ZIP File Explorer", short: "List entries inside a .zip.", category: "Files", icon: FileArchive, Component: lazy(() => import("./pages/ZipExplorer")) },
  { slug: "folder-tree", title: "Folder Structure Visualizer", short: "Render an ASCII directory tree.", category: "Files", icon: FolderTree, Component: lazy(() => import("./pages/FolderTree")) },

  // ─── Media ─────────────────────────────────────────────────────────────
  { slug: "color", title: "Color Converter", short: "HEX ↔ RGB ↔ HSL.", category: "Media", icon: Palette, Component: lazy(() => import("./pages/ColorConverter")) },
  { slug: "css-box", title: "CSS Box Model Visualizer", short: "Visualize margin / border / padding.", category: "Media", icon: Box, Component: lazy(() => import("./pages/CssBoxModel")) },
  { slug: "pdf-merge", title: "PDF Merger", short: "Combine PDFs client-side.", category: "Media", icon: FileStack, Component: lazy(() => import("./pages/PdfMerge")) },
  { slug: "pdf-annotate", title: "PDF Annotator", short: "Stamp text onto a PDF page.", category: "Media", icon: PenLine, Component: lazy(() => import("./pages/PdfAnnotate")) },

  // ─── Storage ───────────────────────────────────────────────────────────
  { slug: "snippets", title: "Code Snippet Organizer", short: "Save snippets locally (IndexedDB).", category: "Storage", icon: Code2, Component: lazy(() => import("./pages/Snippets")) },
  { slug: "idb", title: "IndexedDB Viewer", short: "Browse local IndexedDB databases.", category: "Storage", icon: HardDrive, Component: lazy(() => import("./pages/IndexedDbViewer")) },

  // ─── Time ──────────────────────────────────────────────────────────────
  { slug: "timestamp", title: "Timestamp Converter", short: "Unix ↔ ISO ↔ timezones.", category: "Time", icon: Clock, Component: lazy(() => import("./pages/Timestamp")) },
  { slug: "duration", title: "Duration Calculator", short: "Diff between two moments.", category: "Time", icon: CalendarClock, Component: lazy(() => import("./pages/Duration")) },
  { slug: "cron-nl", title: "Cron From English", short: "Translate phrases into cron expressions.", category: "Time", icon: CalendarClock, Component: lazy(() => import("./pages/CronNl")) },
  { slug: "working-days", title: "Working Days Calculator", short: "Diff skipping weekends and holidays.", category: "Time", icon: Calendar, Component: lazy(() => import("./pages/WorkingDays")) },
  { slug: "tz-planner", title: "Time Zone Meeting Planner", short: "Find overlapping work hours across zones.", category: "Time", icon: Clock, Component: lazy(() => import("./pages/TzPlanner")) },
  { slug: "bpm-tap", title: "BPM Tap", short: "Measure tempo by tapping.", category: "Time", icon: Music2, Component: lazy(() => import("./pages/BpmTap")) },
  { slug: "rrule", title: "RRULE Preview", short: "Parse iCalendar RRULE and preview runs.", category: "Time", icon: Repeat, tags: ["icalendar", "recurrence"], Component: lazy(() => import("./pages/Rrule")) },

  // ─── Crypto ────────────────────────────────────────────────────────────
  { slug: "keypair", title: "RSA / EC Keypair", short: "Generate keys via WebCrypto.", category: "Crypto", icon: ShieldEllipsis, Component: lazy(() => import("./pages/Keypair")) },
  { slug: "password", title: "Password / Passphrase", short: "Strong passwords + entropy meter.", category: "Crypto", icon: Lock, Component: lazy(() => import("./pages/PasswordGen")) },
  { slug: "hmac", title: "HMAC Signer / Verifier", short: "Sign and verify HMAC digests.", category: "Crypto", icon: Fingerprint, Component: lazy(() => import("./pages/Hmac")) },
  { slug: "kdf", title: "Key Derivation", short: "PBKDF2 / HKDF via WebCrypto.", category: "Crypto", icon: ShieldQuestion, Component: lazy(() => import("./pages/Kdf")) },
  { slug: "aes-gcm", title: "AES-GCM Encrypt / Decrypt", short: "Password-based AES-256-GCM.", category: "Crypto", icon: Lock, Component: lazy(() => import("./pages/AesGcm")) },
  { slug: "file-hash", title: "File Hash", short: "Drag a file → SHA-1 / 256 / 512.", category: "Crypto", icon: Fingerprint, Component: lazy(() => import("./pages/FileHash")) },
  { slug: "totp", title: "TOTP / HOTP", short: "RFC 6238 one-time codes.", category: "Crypto", icon: TimerReset, tags: ["2fa", "google authenticator"], Component: lazy(() => import("./pages/Totp")) },

  // ─── Misc ──────────────────────────────────────────────────────────────
  { slug: "qr", title: "QR Code", short: "Generate or scan from image.", category: "Misc", icon: QrCode, Component: lazy(() => import("./pages/Qr")) },
  { slug: "barcode", title: "Barcode Generator", short: "Code128, EAN, UPC, and more.", category: "Misc", icon: BarcodeIcon, Component: lazy(() => import("./pages/Barcode")) },
  { slug: "mermaid", title: "Mermaid Preview", short: "Render flowcharts and sequence diagrams.", category: "Misc", icon: FileCode, tags: ["diagram", "flowchart", "sequence"], Component: lazy(() => import("./pages/MermaidPreview")) },
  { slug: "identicon", title: "Identicon Generator", short: "Deterministic avatars from strings.", category: "Misc", icon: ImageIcon, Component: lazy(() => import("./pages/Identicon")) },
  { slug: "ciphers", title: "Toy Ciphers", short: "Morse, NATO, leet, Atbash, ROT13, Caesar.", category: "Misc", icon: Languages, Component: lazy(() => import("./pages/Cipher")) },

  // ─── Browser ───────────────────────────────────────────────────────────
  { slug: "web-storage", title: "Web Storage Viewer", short: "localStorage / sessionStorage for this origin.", category: "Browser", icon: HardDrive, Component: lazy(() => import("./pages/WebStorage")) },
  { slug: "cookies", title: "Cookie Viewer", short: "JS-visible cookies on this origin.", category: "Browser", icon: CookieIcon, Component: lazy(() => import("./pages/CookieViewer")) },
  { slug: "cache-storage", title: "Cache Storage Viewer", short: "What the service worker has cached.", category: "Browser", icon: Cog, Component: lazy(() => import("./pages/CacheViewer")) },
  { slug: "perf-info", title: "Browser / Performance Info", short: "What this browser knows about your machine.", category: "Browser", icon: Cpu, Component: lazy(() => import("./pages/PerfInfo")) },
  { slug: "webrtc-ice", title: "WebRTC ICE Inspector", short: "Probe host / srflx / relay candidates.", category: "Browser", icon: Radio, Component: lazy(() => import("./pages/WebRtcIce")) },
];

export const toolsBySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));

export const categories: ToolCategory[] = [
  "API",
  "Data",
  "Text & Code",
  "Files",
  "Media",
  "Storage",
  "Time",
  "Crypto",
  "Browser",
  "Web",
  "Misc",
];

export const apiGroups: ApiGroup[] = ["Request", "Spec", "Inspect", "Auth"];
