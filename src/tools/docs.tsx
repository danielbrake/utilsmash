import type { ReactNode } from "react";
import { toolsBySlug, type ToolCategory } from "./registry";

interface DocProps {
  overview: ReactNode;
  steps: ReactNode[];
  tips?: ReactNode[];
}

function Doc({ overview, steps, tips }: DocProps) {
  return (
    <>
      <p>{overview}</p>
      <h4>Step-by-step tutorial</h4>
      <ol>
        {steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      {tips && tips.length > 0 && (
        <>
          <h4>Helpful tips</h4>
          <ul>
            {tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

interface BeginnerGuide {
  purpose: string;
  prepare: string[];
  example: string;
  words: [string, string][];
  trouble: string[];
}

const categoryGuides: Record<ToolCategory, BeginnerGuide> = {
  API: {
    purpose: "APIs are the way one app asks another app for information or sends it information. These tools help you inspect, test, save, or understand those app-to-app messages.",
    prepare: [
      "Have the URL, file, token, or copied text that you want to inspect.",
      "Do not paste passwords, private keys, or real customer data unless you are comfortable storing it in this browser.",
      "If a tool sends a request, use a test API first so you can learn the buttons without risk.",
    ],
    example: "A common beginner task is copying an API response from a website or browser developer tools, pasting it here, and using the formatted result to see what happened.",
    words: [
      ["request", "A message your browser sends to another system."],
      ["response", "The answer that comes back."],
      ["header", "Extra information attached to a request or response, like content type or authorization."],
      ["token", "A secret-looking string that proves who you are or what you are allowed to access."],
    ],
    trouble: [
      "If you see a CORS or network message, the browser blocked the response. That usually means the API does not allow browser-based testing from this page.",
      "If the result looks empty, check that the URL, method, and authorization details match the API instructions.",
    ],
  },
  Data: {
    purpose: "Data tools help you clean up structured text. Structured text is information arranged in a predictable shape, like rows in a table or keys and values in JSON.",
    prepare: [
      "Start with a small sample if you are unsure. It is easier to spot mistakes in ten lines than in ten thousand.",
      "Keep a copy of the original data somewhere else before changing or downloading a cleaned version.",
      "Look for error messages near the input box; they usually point to the first character or line the tool could not understand.",
    ],
    example: "You might paste messy JSON from an API, press format or repair, then copy the cleaner version into a bug report, spreadsheet, or code file.",
    words: [
      ["JSON", "A common data format made from braces, brackets, names, and values."],
      ["CSV", "A spreadsheet-like text format where commas separate columns."],
      ["schema", "A rulebook that describes what shape data should have."],
      ["field", "One named piece of data, like email or price."],
    ],
    trouble: [
      "If parsing fails, look for missing quotes, extra commas, or copied text before or after the real data.",
      "If columns look shifted, the delimiter may be wrong. Try comma, tab, or semicolon depending on the file.",
    ],
  },
  "Text & Code": {
    purpose: "Text and code tools transform plain text. They are useful when text is almost right but needs a different case, format, order, encoding, or comparison.",
    prepare: [
      "Paste text into the input area and watch the output update.",
      "Use the sample text first if the topic is unfamiliar, then replace it with your own text.",
      "Copy the output only after checking the first few lines to make sure the transformation did what you expected.",
    ],
    example: "You might paste a list of names, sort it, remove duplicates, then copy the cleaned list into an email or spreadsheet.",
    words: [
      ["input", "The text you provide."],
      ["output", "The result the tool creates."],
      ["regex", "A compact pattern used to find matching text."],
      ["escape", "Writing special characters in a safe text form, such as turning a line break into \\n."],
    ],
    trouble: [
      "If the output looks strange, try a smaller sample so you can see exactly where the change starts.",
      "For regex tools, a tiny punctuation change can alter the result. Test with plain words before using a complex pattern.",
    ],
  },
  Files: {
    purpose: "File tools read files you choose from your computer and help you inspect, compare, rename, or understand them.",
    prepare: [
      "Choose a small file or folder first while learning the tool.",
      "Keep backups before renaming, deleting, or reorganizing real files.",
      "Most file work happens inside the browser, so nothing is uploaded unless a tool clearly says it sends a request.",
    ],
    example: "You might drop a zip file to list what is inside before opening it, or compare two environment files to find missing settings.",
    words: [
      ["path", "A file or folder location."],
      ["extension", "The ending of a filename, like .json, .zip, or .pdf."],
      ["preview", "A safe look at what will happen before you apply it."],
      ["hash", "A short fingerprint calculated from a file."],
    ],
    trouble: [
      "If a file will not open, check that it is the expected type and not password-protected.",
      "If a browser permission prompt appears, allow it only for files or folders you intentionally selected.",
    ],
  },
  Media: {
    purpose: "Media tools help with visual or document files such as colors and PDFs. They are designed for quick inspection and small edits.",
    prepare: [
      "Use a copy of important PDFs while testing.",
      "Check the preview before downloading the final result.",
      "Large documents can take a little time because the work happens in your browser.",
    ],
    example: "You might combine two PDFs into one file, stamp a note on a PDF page, or convert a color from HEX to RGB for a design handoff.",
    words: [
      ["HEX", "A color written as numbers and letters, like #3366ff."],
      ["RGB", "A color described by red, green, and blue amounts."],
      ["PDF", "A document format that keeps layout consistent across devices."],
      ["preview", "A look at the result before saving it."],
    ],
    trouble: [
      "If a PDF looks wrong, it may use forms, encryption, or unusual fonts that simple browser tools cannot fully edit.",
      "If a color looks different in another app, confirm both apps are using the same color format.",
    ],
  },
  Storage: {
    purpose: "Storage tools show information this site or your browser saved locally. They are helpful for finding saved snippets, preferences, and browser databases.",
    prepare: [
      "Treat stored values as real data. Deleting them can reset preferences or remove saved work.",
      "Export anything important before deleting a database, key, or snippet.",
      "If you are unsure, copy a value out first and keep it somewhere safe.",
    ],
    example: "You might open the snippets tool to save a useful command, or inspect IndexedDB to confirm a collection was saved.",
    words: [
      ["localStorage", "A small browser storage area for simple text values."],
      ["IndexedDB", "A larger browser database for structured app data."],
      ["record", "One saved item in a database."],
      ["origin", "This exact website address; browser storage is separated by origin."],
    ],
    trouble: [
      "If saved data disappears, check whether you changed browsers, used private browsing, or cleared site data.",
      "If a page behaves oddly, removing this app's saved data can reset it, but export first if the data matters.",
    ],
  },
  Time: {
    purpose: "Time tools convert dates, schedules, time zones, and repeating rules into forms that are easier to understand.",
    prepare: [
      "Check whether your input is in seconds, milliseconds, local time, or UTC.",
      "Write down the time zone you care about before converting.",
      "For schedules, preview several upcoming dates instead of trusting only the first result.",
    ],
    example: "You might paste a Unix timestamp from a log file and convert it into a normal date in your local time zone.",
    words: [
      ["UTC", "A world-standard time zone used by servers and logs."],
      ["timestamp", "A number or text value that represents a specific date and time."],
      ["cron", "A compact schedule format often used by servers."],
      ["RRULE", "A calendar rule for repeating events."],
    ],
    trouble: [
      "If a time is off by a few hours, check the time zone first.",
      "If it is off by a factor of 1000, you may have mixed seconds and milliseconds.",
    ],
  },
  Crypto: {
    purpose: "Crypto tools help with security-related calculations such as keys, hashes, passwords, signatures, and one-time codes.",
    prepare: [
      "Use test data while learning. Real secrets should be handled carefully, even in local tools.",
      "Do not share private keys, passwords, seed phrases, or 2FA secrets with anyone.",
      "Copy outputs exactly. One missing character usually makes a cryptographic value unusable.",
    ],
    example: "You might generate a random password, calculate a file hash to verify a download, or inspect a token used in a test system.",
    words: [
      ["secret", "A value that must stay private."],
      ["hash", "A one-way fingerprint of text or a file."],
      ["key", "A value used to sign, verify, encrypt, or decrypt data."],
      ["signature", "Proof that data was created with a matching key or secret."],
    ],
    trouble: [
      "If verification fails, check for extra spaces, line breaks, wrong algorithm, or the wrong key.",
      "If you are not sure whether a value is safe to paste, use fake sample data instead.",
    ],
  },
  Browser: {
    purpose: "Browser tools show what your current browser can see, store, cache, or report about this site and your device.",
    prepare: [
      "Remember that these results are for this browser on this computer only.",
      "Deleting browser data can log you out or reset this app's settings.",
      "Use browser developer tools if you need deeper inspection than this quick view provides.",
    ],
    example: "You might check localStorage to see whether a setting was saved, or inspect Cache Storage after a service-worker update.",
    words: [
      ["cache", "Saved copies of files the browser may reuse later."],
      ["cookie", "A small value websites use for sessions, preferences, or tracking."],
      ["service worker", "A background browser script that can cache files or handle offline behavior."],
      ["candidate", "A possible network path used by WebRTC."],
    ],
    trouble: [
      "If you do not see a cookie, it may be HttpOnly, which means JavaScript is not allowed to read it.",
      "If cached content seems stale, clear the cache for this site and reload.",
    ],
  },
  Web: {
    purpose: "Web inspection tools help you understand browser-facing content such as HTML and file signatures before using or sharing it.",
    prepare: [
      "Paste or drop only the specific content you want to inspect.",
      "Treat unknown HTML, files, and links with caution.",
      "Use the cleaned or detected result as a clue, then verify important decisions with a trusted source.",
    ],
    example: "You might paste HTML from a CMS to remove unsafe script tags before previewing it.",
    words: [
      ["HTML", "The markup language used to describe web page content."],
      ["sanitize", "Remove unsafe or unwanted parts."],
      ["MIME type", "A label that says what kind of file something is."],
      ["magic bytes", "The first bytes of a file that often reveal its true type."],
    ],
    trouble: [
      "If sanitized HTML looks different, the removed parts were likely unsafe or unsupported.",
      "If a detected type disagrees with the filename, inspect the file carefully before trusting it.",
    ],
  },
  Misc: {
    purpose: "Miscellaneous tools handle small everyday jobs that do not fit neatly into another category, such as QR codes, barcodes, diagrams, avatars, and toy ciphers.",
    prepare: [
      "Start with the sample value and change one setting at a time.",
      "Use download or copy buttons after checking the preview.",
      "For security-related work, remember that toy ciphers and visual codes are not encryption.",
    ],
    example: "You might create a QR code for a URL, generate a barcode for test data, or preview a Mermaid diagram before putting it in documentation.",
    words: [
      ["QR code", "A square code phones can scan."],
      ["barcode", "A striped code scanners can read."],
      ["diagram", "A visual explanation of steps or relationships."],
      ["cipher", "A way to transform text; toy ciphers are for learning, not real security."],
    ],
    trouble: [
      "If a generated code will not scan, increase its size, use higher error correction, or test with a simpler value.",
      "If a diagram fails, start from the sample and add your changes slowly.",
    ],
  },
};

export function BeginnerGuide({ slug }: { slug: string }) {
  const tool = toolsBySlug[slug];
  if (!tool) return null;
  const guide = categoryGuides[tool.category];
  return (
    <div className="beginner-guide">
      <h4>Start here</h4>
      <p>
        <strong>{tool.title}</strong> is for: {tool.short}
      </p>
      <p>{guide.purpose}</p>
      <h4>Before you start</h4>
      <ul>
        {guide.prepare.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h4>Simple example</h4>
      <p>{guide.example}</p>
      <h4>Words you may see</h4>
      <dl>
        {guide.words.map(([term, meaning]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
      <h4>If something goes wrong</h4>
      <ul>
        {guide.trouble.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

const L = ({ to, children }: { to: string; children: ReactNode }) => (
  <a href={`#/tools/${to}`}>{children}</a>
);

export const docs: Record<string, () => ReactNode> = {
  // ─── API · Request ───────────────────────────────────────────────────────
  "api-workbench": () => (
    <Doc
      overview={<><strong>API Workbench</strong> is the flagship Postman-style request runner: method, URL, params, headers, auth, body, pre-request script, and assertions, all in one screen.</>}
      steps={[
        <>Pick a method, type the URL. Use <code>{`{{var}}`}</code> to reference variables from the active environment (selected at the top right).</>,
        <>Open the relevant tab — <strong>Params</strong> for query string, <strong>Headers</strong>, <strong>Auth</strong> (Bearer / Basic / API-key), or <strong>Body</strong> (json / raw / form-data / form-urlencoded / GraphQL).</>,
        <>Click <strong>Send</strong>. The response shows status, time, body, headers, and assertion pass/fail.</>,
      ]}
      tips={[
        <>Add assertions under <strong>Tests</strong> (status equals, JSONPath equals, response-time, header match, body contains). They run automatically after each request.</>,
        <>Pre-scripts let you compute headers or variables before sending: <code>pm.variables.set("ts", Date.now())</code>, <code>pm.headers.set("X-Sig", "...")</code>.</>,
        <>Click <strong>Save to Collection</strong> to persist a request; click <strong>Diff</strong> on a JSON response to send the body to <L to="json-diff">JSON Structural Diff</L>.</>,
        <>If you get a network error with status 0, that's CORS. The browser blocks responses from origins that don't return <code>Access-Control-Allow-Origin</code>. Copy the snippet and run it from a backend instead.</>,
      ]}
    />
  ),
  "api-collections": () => (
    <Doc
      overview={<><strong>API Collections</strong> stores saved requests in a folder tree (IndexedDB-backed), and lets you manage environments and run folders against datasets.</>}
      steps={[
        <>Create a collection (left rail, <strong>+</strong>) or import one — Postman v2.1, OpenAPI 3.0, HAR, or curl.</>,
        <>Click a request to open it in the <L to="api-workbench">Workbench</L>. Use <strong>Save to Collection</strong> from the Workbench to round-trip changes back.</>,
        <>Create environments and toggle the active one via the radio next to each. Variables resolve as <code>{`{{name}}`}</code> at send time. Mark secrets to mask them in the UI.</>,
      ]}
      tips={[
        <>The Runner tab takes an optional dataset (CSV header row + data rows, or a JSON array of objects). Each row layers over the environment, so the folder runs once per row.</>,
        <>Click the ▶ on any folder in the tree to start a run; results show per-request status, time, and assertion counts.</>,
        <>Export to Postman v2.1 with the <strong>Export</strong> button — useful for sharing with teammates who use Postman proper.</>,
      ]}
    />
  ),
  "curl": () => (
    <Doc
      overview={<><strong>cURL → fetch / Axios</strong> converts a curl command-line you copied from somewhere (browser DevTools, docs) into idiomatic JS.</>}
      steps={[
        <>Paste a curl command (multi-line with <code>\</code> continuations is fine).</>,
        <>Read the parsed result on the right and copy the fetch or axios snippet.</>,
      ]}
      tips={[
        <>For a richer flow, open the curl in the <L to="api-workbench">API Workbench</L> via its <strong>Import curl</strong> button — you can edit fields and actually send.</>,
        <>Unknown curl flags are silently skipped; the URL must be present.</>,
      ]}
    />
  ),
  "ws": () => (
    <Doc
      overview={<><strong>WebSocket Tester</strong> opens a WS connection and lets you send and receive messages interactively.</>}
      steps={[
        <>Enter a <code>ws://</code> or <code>wss://</code> URL and click <strong>Connect</strong>.</>,
        <>Type a payload (text or JSON) and click <strong>Send</strong> — incoming messages stream into the log below.</>,
        <>Click <strong>Disconnect</strong> to close.</>,
      ]}
      tips={[
        <>Public test servers: <code>wss://echo.websocket.events</code> echoes whatever you send.</>,
        <>Browser TLS rules still apply — secure pages can only open <code>wss://</code> connections.</>,
      ]}
    />
  ),
  "webhook": () => (
    <Doc
      overview={<><strong>Webhook Tester</strong> simulates webhook payloads locally for examining what your handler would receive. There's no public endpoint involved.</>}
      steps={[
        <>Pick a provider preset (GitHub push, Stripe payment_intent, etc.) or write a custom JSON body.</>,
        <>Edit headers (e.g., signatures) and observe the generated payload.</>,
      ]}
      tips={[
        <>For real public webhook receivers use a service like webhook.site; this tool is for offline mock/inspection only.</>,
      ]}
    />
  ),
  "mock-api": () => (
    <Doc
      overview={<><strong>Local API Mock Server</strong> defines routes that respond with canned data, runnable from your frontend during development.</>}
      steps={[
        <>Define a path, method, status, and JSON body for each mock route.</>,
        <>Start the mock (service-worker-based) and point your fetch calls at it.</>,
      ]}
      tips={[
        <>Use <L to="openapi-mock">OpenAPI Mock Generator</L> if you already have a spec — it bootstraps mock responses for every operation.</>,
      ]}
    />
  ),
  // ─── API · Spec ─────────────────────────────────────────────────────────
  "openapi": () => (
    <Doc
      overview={<><strong>OpenAPI Viewer</strong> renders a Swagger/OpenAPI 3 spec as a browsable list of operations, schemas, and examples.</>}
      steps={[
        <>Paste or drop an OpenAPI JSON file.</>,
        <>Click any operation to expand parameters, request body, and responses.</>,
      ]}
      tips={[
        <>Use <L to="openapi-snippets">OpenAPI → Snippets</L> to bulk-generate fetch/curl calls, or <L to="openapi-diff">OpenAPI Diff</L> to compare two versions.</>,
        <>YAML specs aren't supported here — convert to JSON via <L to="yaml-toml-json">YAML↔JSON↔TOML</L> first.</>,
      ]}
    />
  ),
  "openapi-mock": () => (
    <Doc
      overview={<><strong>OpenAPI Mock Generator</strong> turns request/response schemas into realistic example payloads.</>}
      steps={[
        <>Paste an OpenAPI 3 JSON spec.</>,
        <>Pick an operation; the tool synthesizes example request & response bodies from the schemas (using <code>example</code> fields when present).</>,
      ]}
      tips={[
        <>Helpful for prototyping a frontend before the backend exists — feed the output into <L to="mock-api">Local API Mock Server</L>.</>,
      ]}
    />
  ),
  "openapi-snippets": () => (
    <Doc
      overview={<><strong>OpenAPI → Snippets</strong> bulk-generates fetch, curl, or axios call snippets for every operation in a spec.</>}
      steps={[
        <>Paste an OpenAPI JSON spec.</>,
        <>Pick a target language/library; the tool emits a snippet per path × method.</>,
        <>Copy what you need into your codebase.</>,
      ]}
      tips={[
        <>Pair with <L to="api-collections">API Collections</L>: import the same spec to get runnable saved requests instead of just snippets.</>,
      ]}
    />
  ),
  "openapi-diff": () => (
    <Doc
      overview={<><strong>OpenAPI Diff</strong> compares two specs and shows what's been added, removed, or changed at the path / schema level.</>}
      steps={[
        <>Paste the old spec on the left, the new on the right.</>,
        <>Review the operations grouped by added / removed / modified.</>,
      ]}
      tips={[
        <>Use this before releasing a breaking API change — anything in "removed" or "changed parameter type" is a red flag.</>,
      ]}
    />
  ),
  "graphql": () => (
    <Doc
      overview={<><strong>GraphQL Playground Lite</strong> formats and validates a GraphQL query, and packages it into an HTTP request body.</>}
      steps={[
        <>Paste a query and (optionally) variables JSON.</>,
        <>Get a formatted query and a ready-to-send <code>{`{ query, variables }`}</code> payload.</>,
      ]}
      tips={[
        <>To actually send the request, copy the payload into the <L to="api-workbench">API Workbench</L> with body mode <strong>graphql</strong>.</>,
      ]}
    />
  ),
  "graphql-schema": () => (
    <Doc
      overview={<><strong>GraphQL Schema Visualizer</strong> takes an SDL schema and renders types, interfaces, enums, and their relationships.</>}
      steps={[
        <>Paste SDL (<code>type Query {`{ ... }`}</code>, etc.).</>,
        <>Browse types in the left pane; click a type to see its fields, args, and which types reference it.</>,
      ]}
      tips={[
        <>You can introspect a real server's schema with a SDL-dump query, then paste the result here.</>,
      ]}
    />
  ),
  // ─── API · Inspect ──────────────────────────────────────────────────────
  "api-format": () => (
    <Doc
      overview={<><strong>API Response Formatter</strong> pretty-prints whatever you paste — JSON, JSONL, escaped strings, even doubly-escaped JSON-in-JSON.</>}
      steps={[
        <>Paste the raw response.</>,
        <>Get a formatted view; toggle escape-unescape if you have a stringified JSON.</>,
      ]}
      tips={[
        <>If parsing fails, try <L to="json-repair">JSON Repair</L> for common syntactic problems.</>,
      ]}
    />
  ),
  "headers": () => (
    <Doc
      overview={<><strong>HTTP Header Explorer</strong> parses headers you paste and explains each one — what it does, where it's defined, security implications.</>}
      steps={[
        <>Paste a block of headers (one per line, <code>Name: value</code>).</>,
        <>Each row gets a plain-English description and links to the relevant RFC/MDN.</>,
      ]}
      tips={[
        <>Useful for reviewing CORS headers (<code>Access-Control-*</code>), CSP, HSTS, and cache directives before a deploy.</>,
      ]}
    />
  ),
  "http-status": () => (
    <Doc
      overview={<><strong>HTTP Status Codes</strong> is a searchable reference — what each code means and when servers should use it.</>}
      steps={[
        <>Type a number (e.g. <code>418</code>) or a keyword (<code>"gateway"</code>).</>,
      ]}
      tips={[
        <>Bookmark this tool — it's faster than fishing through MDN. Status classes (2xx/3xx/4xx/5xx) are color-coded.</>,
      ]}
    />
  ),
  "har": () => (
    <Doc
      overview={<><strong>HAR File Viewer</strong> opens a saved network capture from browser DevTools and lets you browse it offline.</>}
      steps={[
        <>In your browser's DevTools → Network, right-click any request and "Save all as HAR with content".</>,
        <>Drop the <code>.har</code> file here; entries appear in a table you can filter and click into.</>,
      ]}
      tips={[
        <>HAR files can include cookies and auth tokens — never share one without scrubbing first.</>,
        <>From a HAR, you can import individual requests into <L to="api-collections">API Collections</L> (use the file import button).</>,
      ]}
    />
  ),
  "url": () => (
    <Doc
      overview={<><strong>URL Parser & Query Editor</strong> decomposes a URL into protocol / host / path / params and lets you edit each part with round-trip rebuild.</>}
      steps={[
        <>Paste a URL.</>,
        <>Edit the host, path, or query-string rows; the canonical URL rebuilds live.</>,
      ]}
      tips={[
        <>Handy for crafting OAuth callback URLs or copying around <code>utm_*</code> parameters.</>,
      ]}
    />
  ),
  "cookie": () => (
    <Doc
      overview={<><strong>Cookie Parser</strong> decodes <code>Set-Cookie</code> or <code>Cookie</code> headers and flags risky attributes.</>}
      steps={[
        <>Paste one or more <code>Set-Cookie</code> response headers.</>,
        <>Each cookie is broken into name / value / attributes (<code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code>, <code>Expires</code>).</>,
      ]}
      tips={[
        <>The tool warns on <code>SameSite=None</code> without <code>Secure</code>, and on long-lived auth cookies.</>,
      ]}
    />
  ),
  // ─── API · Auth ─────────────────────────────────────────────────────────
  "jwt": () => (
    <Doc
      overview={<><strong>JWT Decoder</strong> splits a JWT into header / payload / signature and pretty-prints the JSON pieces.</>}
      steps={[
        <>Paste a JWT (three base64 segments joined with dots).</>,
        <>Read the header (alg, typ, kid), the claims, and the raw signature bytes.</>,
      ]}
      tips={[
        <>Decoding ≠ verifying. Use <L to="jwt-verify">JWT Verifier</L> to actually check the signature.</>,
        <>The signature bytes are not the JSON-decoded signature — they're whatever the algorithm produced.</>,
      ]}
    />
  ),
  "jwt-verify": () => (
    <Doc
      overview={<><strong>JWT Verifier</strong> validates a JWT signature against a key, locally, using WebCrypto.</>}
      steps={[
        <>Paste the JWT.</>,
        <>Supply the key (HS256 secret, or RS256/ES256 public PEM / JWK).</>,
        <>The tool reports pass/fail plus the parsed claims.</>,
      ]}
      tips={[
        <>The <code>alg</code> header must match the key kind. <code>none</code> is always rejected.</>,
        <>Use <L to="jwt-jwk">JWT / JWK Converter</L> to turn a PEM key into a JWK if your verifier expects one.</>,
      ]}
    />
  ),
  "jwt-sign": () => (
    <Doc
      overview={<><strong>JWT Signer</strong> creates a signed JWT from a header + payload using HS256, RS256, or ES256.</>}
      steps={[
        <>Edit the header and payload JSON.</>,
        <>Provide a key (secret for HS256, private PEM/JWK for RS256/ES256).</>,
        <>Copy the produced token.</>,
      ]}
      tips={[
        <>Don't sign with HS256 + a public key — that's a known confused-deputy bug class. Use asymmetric algorithms with asymmetric keys.</>,
      ]}
    />
  ),
  "jwt-jwk": () => (
    <Doc
      overview={<><strong>JWT / JWK Converter</strong> converts between PEM and JWK representations of public keys, and computes JWK thumbprints (RFC 7638).</>}
      steps={[
        <>Paste a PEM or JWK.</>,
        <>The other representation appears alongside, plus the SHA-256 thumbprint.</>,
      ]}
      tips={[
        <>Thumbprints are useful as a <code>kid</code> value in a JWKS endpoint.</>,
      ]}
    />
  ),
  "oauth": () => (
    <Doc
      overview={<><strong>OAuth 2.0 Flow Visualizer</strong> walks through each grant type (authorization code, client credentials, device code, refresh) as a diagram.</>}
      steps={[
        <>Pick a grant type from the selector.</>,
        <>Step through the message exchange — what each party sends and receives.</>,
      ]}
      tips={[
        <>For a real flow, pair with <L to="oauth-pkce">OAuth State / PKCE</L> to generate the cryptographic parameters you'd actually use.</>,
      ]}
    />
  ),
  "oauth-pkce": () => (
    <Doc
      overview={<><strong>OAuth State / PKCE</strong> generates the random values you need for an authorization-code-with-PKCE flow: a <code>state</code> token, a <code>code_verifier</code>, and the matching S256 <code>code_challenge</code>.</>}
      steps={[
        <>Click <strong>Generate</strong>.</>,
        <>Copy <code>state</code> + <code>code_challenge</code> for the authorize URL; store <code>code_verifier</code> for the token exchange.</>,
      ]}
      tips={[
        <>State and verifier are generated via <code>crypto.getRandomValues</code> — never reuse them.</>,
      ]}
    />
  ),
  "cert": () => (
    <Doc
      overview={<><strong>Certificate Inspector</strong> parses PEM X.509 certificates and shows subject, issuer, SAN, validity, key info, and extensions.</>}
      steps={[
        <>Paste a PEM-encoded certificate (<code>-----BEGIN CERTIFICATE-----</code>…).</>,
        <>Read the structured view — expiry, signature algorithm, fingerprint, key usage.</>,
      ]}
      tips={[
        <>For a remote server, grab the chain with <code>openssl s_client -showcerts -connect host:443</code> and paste each cert in turn.</>,
      ]}
    />
  ),

  // ─── Data ───────────────────────────────────────────────────────────────
  "json": () => (
    <Doc
      overview={<><strong>JSON Visualizer / Editor</strong> pretty-prints JSON and renders it as a foldable tree you can drill into.</>}
      steps={[
        <>Paste JSON into the left textarea.</>,
        <>The right pane shows the parsed tree — click ▶ to expand objects/arrays.</>,
        <>Copy or download the formatted output.</>,
      ]}
      tips={[
        <>Parse errors? Try <L to="json-repair">JSON Repair</L> for missing quotes / trailing commas.</>,
        <>Documents over ~1 MB render faster in <L to="json-large">JSON Large-File Explorer</L>.</>,
      ]}
    />
  ),
  "json-repair": () => (
    <Doc
      overview={<><strong>JSON Repair</strong> fixes common JSON syntax problems — single quotes, trailing commas, comments, unquoted keys, smart quotes — then re-emits clean JSON.</>}
      steps={[
        <>Paste broken JSON.</>,
        <>Read the repaired output and a diff of what changed.</>,
      ]}
      tips={[
        <>If your input is intentionally JSON5 (comments are meant to survive), use <L to="json5">JSON5 ↔ JSON</L> instead.</>,
      ]}
    />
  ),
  "json5": () => (
    <Doc
      overview={<><strong>JSON5 ↔ JSON</strong> converts between strict JSON and JSON5 (comments, single quotes, trailing commas, hex numbers).</>}
      steps={[
        <>Pick a direction (JSON5 → JSON or JSON → JSON5).</>,
        <>Paste; the other side renders live.</>,
      ]}
      tips={[
        <>Going strict → JSON5 doesn't reintroduce comments — JSON has none to preserve.</>,
      ]}
    />
  ),
  "json-merge": () => (
    <Doc
      overview={<><strong>JSON Merge / Patch</strong> applies RFC 7396 (Merge Patch) or RFC 6902 (JSON Patch) to a base document and shows the result.</>}
      steps={[
        <>Paste the base document.</>,
        <>Paste a patch; pick 7396 or 6902.</>,
        <>See the patched result and a diff.</>,
      ]}
      tips={[
        <>7396 (merge) is dead simple — null deletes, objects merge recursively. 6902 (patch) is op-based (add/remove/replace) and lets you target paths precisely.</>,
      ]}
    />
  ),
  "json-diff": () => (
    <Doc
      overview={<><strong>JSON Structural Diff</strong> compares two JSON documents by path, not as text — so key ordering and whitespace don't pollute the diff.</>}
      steps={[
        <>Paste documents into A and B.</>,
        <>The changes list shows added / removed / changed by path (e.g., <code>$.users[2].email</code>).</>,
      ]}
      tips={[
        <>The <L to="api-workbench">API Workbench</L> has a "Diff" button on JSON responses that opens this tool with the body pre-loaded.</>,
      ]}
    />
  ),
  "json-schema-gen": () => (
    <Doc
      overview={<><strong>JSON Schema Generator</strong> infers a draft-07 schema from one or more sample JSON documents.</>}
      steps={[
        <>Paste a sample (or several joined as an array).</>,
        <>Pick required-field strictness and copy the produced schema.</>,
      ]}
      tips={[
        <>Inference always reflects the data it sees — give it varied samples (nulls, missing keys, alternate shapes) to get a more permissive schema.</>,
        <>Validate the schema against new data in <L to="json-schema">JSON Schema Validator</L>.</>,
      ]}
    />
  ),
  "sql-json": () => (
    <Doc
      overview={<><strong>JSON ↔ SQL</strong> converts JSON rows to <code>INSERT</code> statements and <code>CREATE TABLE</code> DDL — or parses results back into JSON.</>}
      steps={[
        <>Paste a JSON array of row objects.</>,
        <>Pick a dialect (Postgres / MySQL) and a table name. Generated DDL + inserts appear.</>,
      ]}
      tips={[
        <>Strings are escaped per dialect; null is preserved. Inspect the DDL before running — column types are inferred and may need tuning.</>,
      ]}
    />
  ),
  "tsv-fixed": () => (
    <Doc
      overview={<><strong>TSV / Fixed-Width Converter</strong> converts tab-separated and fixed-column-width text to/from JSON.</>}
      steps={[
        <>Paste TSV or fixed-width data.</>,
        <>For fixed-width, define column widths in the header row.</>,
        <>Get JSON rows on the right.</>,
      ]}
      tips={[
        <>For comma-separated input use <L to="csv-to-json">CSV → JSON</L>; for cleanup first use <L to="csv-clean">CSV Cleaner</L>.</>,
      ]}
    />
  ),
  "proto-avro": () => (
    <Doc
      overview={<><strong>Protobuf / Avro Viewer</strong> parses <code>.proto</code> definitions or Avro schemas and renders them as readable structures.</>}
      steps={[
        <>Paste a <code>.proto</code> or Avro JSON schema.</>,
        <>Browse messages / fields, with types and field numbers.</>,
      ]}
      tips={[
        <>This is a viewer, not a serializer. To decode wire bytes you still need a generated stub.</>,
      ]}
    />
  ),
  "csv-to-json": () => (
    <Doc
      overview={<><strong>CSV → JSON Converter</strong> parses CSV (with quoted fields, escapes, and custom delimiters) into a JSON array of row objects.</>}
      steps={[
        <>Paste CSV with a header row.</>,
        <>Optionally pick a delimiter (comma / tab / semicolon).</>,
        <>Copy or download the JSON.</>,
      ]}
      tips={[
        <>If your CSV is malformed (unbalanced quotes, mixed delimiters), run it through <L to="csv-clean">CSV Cleaner</L> first.</>,
      ]}
    />
  ),
  "yaml-toml-json": () => (
    <Doc
      overview={<><strong>YAML ↔ JSON ↔ TOML</strong> converts between three config formats — useful for migrating CI configs, Helm charts, or app settings.</>}
      steps={[
        <>Pick the source format and paste.</>,
        <>Copy the output in the format you want.</>,
      ]}
      tips={[
        <>YAML anchors / aliases resolve to flat values during conversion. TOML doesn't represent <code>null</code> — those fields are dropped going YAML/JSON → TOML.</>,
      ]}
    />
  ),
  "jsonpath": () => (
    <Doc
      overview={<><strong>JSONPath Playground</strong> evaluates JSONPath expressions against a sample document and shows what they match.</>}
      steps={[
        <>Paste a JSON document.</>,
        <>Type an expression like <code>$.users[?(@.role=='admin')].email</code>.</>,
        <>Matches show inline.</>,
      ]}
      tips={[
        <>Implementation is <code>jsonpath-plus</code>; supports filter expressions, recursion (<code>..</code>), and slicing.</>,
        <>Different JSONPath libraries differ on edge cases — test against your server's implementation if it matters.</>,
      ]}
    />
  ),
  "json-schema": () => (
    <Doc
      overview={<><strong>JSON Schema Validator</strong> validates a JSON document against a JSON Schema (draft-07 / 2019-09 / 2020-12) and lists every error with its path.</>}
      steps={[
        <>Paste the schema on the left, the data on the right.</>,
        <>Read pass/fail and any per-field errors.</>,
      ]}
      tips={[
        <>To produce a schema from data, use <L to="json-schema-gen">JSON Schema Generator</L> first.</>,
      ]}
    />
  ),
  "json-to-ts": () => (
    <Doc
      overview={<><strong>JSON → TypeScript / Zod</strong> infers TypeScript <code>interface</code>s or a Zod schema from a sample JSON.</>}
      steps={[
        <>Paste a sample document.</>,
        <>Pick a target (interfaces or Zod) and a root type name.</>,
        <>Copy the generated code.</>,
      ]}
      tips={[
        <>Optional fields are inferred from samples where a key is missing. Feed multiple variants joined as an array to get a more accurate union.</>,
      ]}
    />
  ),
  "csv-md": () => (
    <Doc
      overview={<><strong>CSV ↔ Markdown Table</strong> converts between CSV and GitHub-flavored Markdown tables.</>}
      steps={[
        <>Pick a direction and paste.</>,
        <>The other format renders live.</>,
      ]}
      tips={[
        <>Pipe (<code>|</code>) characters inside cells get escaped automatically when going CSV → Markdown.</>,
      ]}
    />
  ),
  "xml-json": () => (
    <Doc
      overview={<><strong>XML ↔ JSON + XPath</strong> converts XML to JSON and runs XPath queries against the original XML.</>}
      steps={[
        <>Paste XML.</>,
        <>Either browse the JSON-ified form, or type an XPath expression to extract nodes.</>,
      ]}
      tips={[
        <>Attributes become keys prefixed with <code>@</code> in the JSON form (configurable).</>,
      ]}
    />
  ),
  "sql": () => (
    <Doc
      overview={<><strong>SQL Formatter</strong> reformats SQL with consistent indentation, keyword case, and line breaks.</>}
      steps={[
        <>Paste a query (any dialect — Postgres, MySQL, SQLite, BigQuery, Snowflake).</>,
        <>Pick the dialect and a keyword case; copy the formatted output.</>,
      ]}
      tips={[
        <>The formatter doesn't validate or execute — it only reflows whitespace.</>,
      ]}
    />
  ),
  "csv-clean": () => (
    <Doc
      overview={<><strong>CSV Cleaner</strong> dedupes rows, trims whitespace, normalizes line endings, and fixes common encoding issues.</>}
      steps={[
        <>Paste messy CSV.</>,
        <>Pick which cleanups to apply.</>,
        <>Copy the cleaned-up result.</>,
      ]}
      tips={[
        <>Run before <L to="csv-to-json">CSV → JSON</L> if you're getting parse errors.</>,
      ]}
    />
  ),
  "json-large": () => (
    <Doc
      overview={<><strong>JSON Large-File Explorer</strong> opens multi-megabyte JSON arrays via virtualized rendering — only visible rows are in the DOM.</>}
      steps={[
        <>Drop a large <code>.json</code> file.</>,
        <>Scroll, filter by JSONPath, and inspect rows lazily.</>,
      ]}
      tips={[
        <>The regular <L to="json">JSON Visualizer</L> renders the whole tree and chokes past ~1 MB. Use this one for big payloads.</>,
      ]}
    />
  ),
  "dedupe": () => (
    <Doc
      overview={<><strong>Data Deduplicator</strong> removes duplicate lines / CSV rows / JSON entries by exact match or by a chosen key.</>}
      steps={[
        <>Paste lines or rows.</>,
        <>Pick the dedupe strategy (whole line, normalized, by column).</>,
      ]}
      tips={[
        <>For complex multi-column keys with JSON rows, you can JSON-encode the relevant fields as the key.</>,
      ]}
    />
  ),
  "grid": () => (
    <Doc
      overview={<><strong>Spreadsheet Grid Editor</strong> is a lightweight Excel-style cell grid for quick tabular work — paste, edit, export.</>}
      steps={[
        <>Paste from a spreadsheet, or edit cells directly.</>,
        <>Use the column/row controls to insert/delete.</>,
        <>Export as CSV or JSON.</>,
      ]}
      tips={[
        <>For real spreadsheet work, this is a notepad, not Excel — formulas aren't evaluated.</>,
      ]}
    />
  ),

  // ─── Text & Code ────────────────────────────────────────────────────────
  "regex": () => (
    <Doc
      overview={<><strong>Regex Tester</strong> evaluates a regular expression against a body of text with live highlighting and a plain-English explanation of the pattern.</>}
      steps={[
        <>Type a pattern and flags (g, i, m, s, u).</>,
        <>Type or paste the test text.</>,
        <>Matches highlight inline; the right pane lists captures with group names.</>,
      ]}
      tips={[
        <>The engine is the browser's RegExp — JavaScript flavor. Things like <code>(?P&lt;name&gt;)</code> (Python style) won't work; use <code>(?&lt;name&gt;)</code>.</>,
        <>For destructive replace, use <L to="find-replace">Find &amp; Replace</L>.</>,
      ]}
    />
  ),
  "base64": () => (
    <Doc
      overview={<><strong>Base64 Encoder / Decoder</strong> encodes UTF-8 text or files to base64 and back, with URL-safe and standard variants.</>}
      steps={[
        <>Pick encode or decode.</>,
        <>Paste input or drop a file; pick standard or URL-safe (no padding).</>,
      ]}
      tips={[
        <>Encoding binary in the browser is fine for small files; large ones may be slow due to strings in memory.</>,
      ]}
    />
  ),
  "diff": () => (
    <Doc
      overview={<><strong>Diff Checker</strong> compares two blocks of text line-by-line (and within-line) and highlights changes.</>}
      steps={[
        <>Paste original on the left, modified on the right.</>,
        <>Toggle word-level vs. line-level diff.</>,
      ]}
      tips={[
        <>For unified-diff (<code>+</code>/<code>-</code> with hunks) input, use <L to="git-diff">Git Diff Visualizer</L> instead.</>,
        <>For JSON, structural diff via <L to="json-diff">JSON Structural Diff</L> is usually more useful than text diff.</>,
      ]}
    />
  ),
  "markdown": () => (
    <Doc
      overview={<><strong>Markdown Editor</strong> is a side-by-side editor with live HTML preview, sanitized via DOMPurify.</>}
      steps={[
        <>Write Markdown on the left.</>,
        <>The right pane renders the HTML preview live.</>,
      ]}
      tips={[
        <>GitHub-flavored extensions (tables, task lists, fenced code) work. Raw HTML in the source is sanitized.</>,
        <>The draft auto-saves to localStorage — clear it via Settings if you want to start fresh.</>,
      ]}
    />
  ),
  "log-analyzer": () => (
    <Doc
      overview={<><strong>Log File Analyzer</strong> filters and summarizes log files — search by regex, group by level, surface error frequencies.</>}
      steps={[
        <>Paste or drop log text.</>,
        <>Apply filters (level, regex, time range).</>,
        <>Browse aggregated counts and the filtered line view.</>,
      ]}
      tips={[
        <>Auto-detects common formats (JSON-per-line, apache combined, syslog).</>,
      ]}
    />
  ),
  "git-diff": () => (
    <Doc
      overview={<><strong>Git Diff Visualizer</strong> renders a unified-diff blob (the output of <code>git diff</code>) as a side-by-side or inline view.</>}
      steps={[
        <>Paste the unified diff.</>,
        <>Read the hunks with added (green) and removed (red) lines.</>,
      ]}
      tips={[
        <>Works with any diff that uses the standard <code>@@</code> hunk markers — not just git (svn diff, hg diff, patch files).</>,
      ]}
    />
  ),
  "uuid-hash": () => (
    <Doc
      overview={<><strong>UUID / Hash Generator</strong> produces UUIDs (v4, v7) and computes MD5 / SHA-1 / SHA-256 / SHA-512 of a given string.</>}
      steps={[
        <>Pick UUID version or hash algorithm.</>,
        <>For hashing, type the input — output updates live.</>,
        <>For UUIDs, click <strong>Generate</strong>.</>,
      ]}
      tips={[
        <>UUIDv4 is random; UUIDv7 is timestamp-ordered (good as DB primary keys).</>,
        <>For HMAC (hash + secret), use <L to="hmac">HMAC Signer / Verifier</L>.</>,
      ]}
    />
  ),
  "cron": () => (
    <Doc
      overview={<><strong>Cron Builder</strong> assembles cron expressions field-by-field with an English description and a preview of the next 10 firing times.</>}
      steps={[
        <>Edit minute / hour / day / month / weekday fields.</>,
        <>Read the English summary and upcoming runs.</>,
      ]}
      tips={[
        <>For natural-language → cron, use <L to="cron-nl">Cron From English</L>.</>,
      ]}
    />
  ),
  "fake-data": () => (
    <Doc
      overview={<><strong>Fake Data Generator</strong> produces synthetic names, emails, addresses, dates, etc. for testing.</>}
      steps={[
        <>Pick the fields you want and the row count.</>,
        <>Generate; export as CSV or JSON.</>,
      ]}
      tips={[
        <>Output is deterministic if you pass a seed — useful for snapshot tests.</>,
      ]}
    />
  ),
  "case": () => (
    <Doc
      overview={<><strong>Text Case Converter</strong> transforms between camelCase, PascalCase, snake_case, kebab-case, SCREAMING_SNAKE, Title Case, and more.</>}
      steps={[
        <>Type or paste the input.</>,
        <>Pick the target case; copy the output.</>,
      ]}
      tips={[
        <>For URL-safe slugs that strip diacritics, use <L to="slug">Slug Generator</L>.</>,
      ]}
    />
  ),
  "number-base": () => (
    <Doc
      overview={<><strong>Number Base Converter</strong> converts integers between binary, octal, decimal, and hex. Uses BigInt — arbitrary precision.</>}
      steps={[
        <>Type a number in any base (prefixes: <code>0b</code> / <code>0o</code> / <code>0x</code>).</>,
        <>Read all four representations side-by-side.</>,
      ]}
      tips={[
        <>Negative numbers and two's-complement views are supported; flip via the toggle.</>,
      ]}
    />
  ),
  "unicode": () => (
    <Doc
      overview={<><strong>Unicode Inspector</strong> breaks a string into codepoints, shows their names, UTF-8 / UTF-16 byte representations, and escapes.</>}
      steps={[
        <>Paste any string.</>,
        <>Each row is a codepoint with its name, category, and bytes.</>,
      ]}
      tips={[
        <>Useful for chasing down invisible characters (zero-width joiners, BOMs, bidi controls) that break parsers.</>,
      ]}
    />
  ),
  "ascii-box": () => (
    <Doc
      overview={<><strong>ASCII Box Drawing</strong> wraps a block of text in Unicode box characters — useful for terminal output or doc diagrams.</>}
      steps={[
        <>Type or paste text.</>,
        <>Pick a style (single / double / rounded / heavy) and padding.</>,
      ]}
      tips={[
        <>Multi-line input is preserved; the box adapts to the widest line.</>,
      ]}
    />
  ),
  "escape": () => (
    <Doc
      overview={<><strong>String Escape / Unescape</strong> handles escapes for JSON, HTML, URL, shell, and regex contexts — in both directions.</>}
      steps={[
        <>Pick a flavor (json / html / url / shell / regex).</>,
        <>Pick escape or unescape; paste the input.</>,
      ]}
      tips={[
        <>JSON-in-JSON (doubly escaped strings) is common in API responses — escape twice or unescape twice as needed.</>,
      ]}
    />
  ),
  "string-stats": () => (
    <Doc
      overview={<><strong>String Statistics</strong> counts characters, words, lines, paragraphs, and shows character/word frequency.</>}
      steps={[
        <>Paste text.</>,
        <>Read counts and the frequency table.</>,
      ]}
      tips={[
        <>Excludes whitespace and is Unicode-aware for word boundaries.</>,
      ]}
    />
  ),
  "lorem": () => (
    <Doc
      overview={<><strong>Lorem Ipsum</strong> generates placeholder text — pick words / sentences / paragraphs and copy.</>}
      steps={[
        <>Pick a unit and count.</>,
        <>Click <strong>Copy</strong>.</>,
      ]}
      tips={[
        <>For domain-realistic placeholder data (names, emails), use <L to="fake-data">Fake Data Generator</L>.</>,
      ]}
    />
  ),
  "slug": () => (
    <Doc
      overview={<><strong>Slug Generator</strong> turns arbitrary text into URL-safe identifiers — lowercased, kebab-cased, with diacritics stripped.</>}
      steps={[
        <>Type or paste a title.</>,
        <>Copy the slug.</>,
      ]}
      tips={[
        <>Configurable: keep numbers, choose separator, transliterate non-Latin scripts when possible.</>,
      ]}
    />
  ),
  "find-replace": () => (
    <Doc
      overview={<><strong>Find &amp; Replace</strong> performs regex search-and-replace with capture group backreferences and the standard flags.</>}
      steps={[
        <>Paste the source text.</>,
        <>Enter a pattern, flags, and replacement (use <code>$1</code>, <code>$2</code> for groups).</>,
        <>Copy the result.</>,
      ]}
      tips={[
        <>For just testing matches (not replacing), use <L to="regex">Regex Tester</L>.</>,
      ]}
    />
  ),
  "sort-lines": () => (
    <Doc
      overview={<><strong>Sort / Shuffle Lines</strong> sorts (alpha, numeric, natural), reverses, dedupes, or shuffles a block of lines.</>}
      steps={[
        <>Paste lines.</>,
        <>Pick the operation.</>,
      ]}
      tips={[
        <>"Natural sort" treats embedded numbers as numbers — <code>file2.txt</code> &lt; <code>file10.txt</code>.</>,
      ]}
    />
  ),
  "sample": () => (
    <Doc
      overview={<><strong>Random Sample / Reverse</strong> picks N random lines (with or without replacement) or reverses line order.</>}
      steps={[
        <>Paste lines.</>,
        <>Pick N and whether to allow duplicates.</>,
      ]}
      tips={[
        <>For seed-stable output (reproducible sampling), provide a seed.</>,
      ]}
    />
  ),
  "whitespace": () => (
    <Doc
      overview={<><strong>Whitespace Normalizer</strong> strips BOMs, converts tabs ↔ spaces, normalizes line endings, and collapses redundant whitespace.</>}
      steps={[
        <>Paste text.</>,
        <>Toggle the cleanups you want.</>,
      ]}
      tips={[
        <>The BOM byte (<code>U+FEFF</code>) at the start of a file is invisible but breaks many parsers — this tool strips it.</>,
      ]}
    />
  ),
  "pluralize": () => (
    <Doc
      overview={<><strong>Pluralize / Singularize</strong> applies English heuristics with common irregulars (child/children, mouse/mice).</>}
      steps={[
        <>Type or paste a word or list.</>,
        <>Pick direction (singular ↔ plural).</>,
      ]}
      tips={[
        <>Heuristics only — proper nouns, technical jargon, and non-English words may fail. Verify before using in shipping code.</>,
      ]}
    />
  ),

  // ─── Files ──────────────────────────────────────────────────────────────
  "file-search": () => (
    <Doc
      overview={<><strong>Local File Search</strong> indexes a folder of files in-browser (File System Access API) and lets you full-text search them without uploading.</>}
      steps={[
        <>Click <strong>Open folder</strong> and grant permission.</>,
        <>Wait for indexing; type a query.</>,
      ]}
      tips={[
        <>Files never leave your machine — the index is built in memory.</>,
        <>Available in Chromium-based browsers; Safari/Firefox have a more limited fallback.</>,
      ]}
    />
  ),
  "env-compare": () => (
    <Doc
      overview={<><strong>Env Config Comparer</strong> compares two <code>.env</code>-style files and highlights missing / extra / different keys.</>}
      steps={[
        <>Paste env A on the left, env B on the right.</>,
        <>Diff view shows per-key status.</>,
      ]}
      tips={[
        <>Use to find which secrets your staging deploy is missing versus prod.</>,
      ]}
    />
  ),
  "rename": () => (
    <Doc
      overview={<><strong>Bulk File Renamer</strong> applies rules to a list of filenames (regex replace, case change, sequential numbering, prefix/suffix) and previews the result.</>}
      steps={[
        <>Paste or drop filenames.</>,
        <>Stack rename operations; preview before applying.</>,
      ]}
      tips={[
        <>The tool only produces a renamed list — to actually rename files on disk, copy the output and run your own script.</>,
      ]}
    />
  ),
  "zip": () => (
    <Doc
      overview={<><strong>ZIP File Explorer</strong> lists entries inside a <code>.zip</code> without uploading it anywhere.</>}
      steps={[
        <>Drop a zip file.</>,
        <>Browse entries; click one to preview text content or download.</>,
      ]}
      tips={[
        <>Encrypted zips aren't supported. Large zips work but expect a brief parse delay.</>,
      ]}
    />
  ),
  "folder-tree": () => (
    <Doc
      overview={<><strong>Folder Structure Visualizer</strong> renders a list of paths as an ASCII directory tree.</>}
      steps={[
        <>Paste paths (one per line, slashes or backslashes).</>,
        <>Copy the rendered tree.</>,
      ]}
      tips={[
        <>Pipe <code>find . -type f</code> or <code>git ls-files</code> output here for a clean folder map.</>,
      ]}
    />
  ),

  // ─── Media ──────────────────────────────────────────────────────────────
  "color": () => (
    <Doc
      overview={<><strong>Color Converter</strong> converts between HEX, RGB, HSL, HSV, and OKLCH with live preview.</>}
      steps={[
        <>Type a color in any format (with or without <code>#</code>, <code>rgb()</code>, etc.).</>,
        <>Read all representations and the swatch.</>,
      ]}
      tips={[
        <>OKLCH (and OKLAB) match perceived lightness better than HSL — useful for palette construction.</>,
      ]}
    />
  ),
  "css-box": () => (
    <Doc
      overview={<><strong>CSS Box Model Visualizer</strong> takes content/padding/border/margin values and draws the resulting box.</>}
      steps={[
        <>Tweak each value.</>,
        <>The box updates live; the computed outer/inner sizes show alongside.</>,
      ]}
      tips={[
        <>Toggle between <code>content-box</code> and <code>border-box</code> sizing to see how each interprets <code>width</code>.</>,
      ]}
    />
  ),
  "pdf-merge": () => (
    <Doc
      overview={<><strong>PDF Merger</strong> combines multiple PDF files into one, client-side, with drag-to-reorder.</>}
      steps={[
        <>Drop PDF files.</>,
        <>Drag to reorder.</>,
        <>Click <strong>Merge</strong>; download the result.</>,
      ]}
      tips={[
        <>Nothing is uploaded — pdf-lib runs locally. Large PDFs may take a moment.</>,
      ]}
    />
  ),
  "pdf-annotate": () => (
    <Doc
      overview={<><strong>PDF Annotator</strong> stamps text onto a PDF page at chosen coordinates (signature, watermark, label).</>}
      steps={[
        <>Drop a PDF.</>,
        <>Pick page, position, text, and font size.</>,
        <>Download the annotated PDF.</>,
      ]}
      tips={[
        <>This adds text on top — the original content remains. For redaction, use a dedicated tool.</>,
      ]}
    />
  ),

  // ─── Storage ────────────────────────────────────────────────────────────
  "snippets": () => (
    <Doc
      overview={<><strong>Code Snippet Organizer</strong> saves code snippets locally in IndexedDB with title, language, and tags.</>}
      steps={[
        <>Click <strong>+</strong> to add a snippet; fill in title / language / code.</>,
        <>Search the list by text or tag.</>,
      ]}
      tips={[
        <>Other tools can drop content here via the in-app handoff — e.g., paste a regex from the Regex Tester or a generated request from API Workbench.</>,
        <>Snippets live in IndexedDB <code>utilsmash-snippets</code> and are <em>not</em> in the Settings export.</>,
      ]}
    />
  ),
  "idb": () => (
    <Doc
      overview={<><strong>IndexedDB Viewer</strong> browses every IndexedDB database on this origin, including UtilSmash's own (collections, environments, snippets, history).</>}
      steps={[
        <>Pick a database; pick an object store.</>,
        <>Browse records; export or delete as needed.</>,
      ]}
      tips={[
        <>Browser DevTools → Application → IndexedDB has more affordances (versioning, schema), but this is faster for spot checks.</>,
      ]}
    />
  ),

  // ─── Time ───────────────────────────────────────────────────────────────
  "timestamp": () => (
    <Doc
      overview={<><strong>Timestamp Converter</strong> converts between Unix timestamps (s / ms), ISO 8601, and human-readable local / UTC times.</>}
      steps={[
        <>Type a timestamp or ISO string.</>,
        <>Read every representation, including arbitrary time zones.</>,
      ]}
      tips={[
        <>Watch the units — older systems use seconds, newer ones milliseconds. The tool auto-detects but you can force a unit.</>,
      ]}
    />
  ),
  "duration": () => (
    <Doc
      overview={<><strong>Duration Calculator</strong> computes the diff between two moments and formats it as days / hours / minutes — or ISO 8601 duration (<code>P3D...</code>).</>}
      steps={[
        <>Type two timestamps or pick from the date pickers.</>,
        <>Read the duration in multiple units.</>,
      ]}
      tips={[
        <>For business-day math (skipping weekends/holidays), use <L to="working-days">Working Days Calculator</L>.</>,
      ]}
    />
  ),
  "cron-nl": () => (
    <Doc
      overview={<><strong>Cron From English</strong> translates phrases like "every weekday at 9am" into a cron expression.</>}
      steps={[
        <>Type a phrase.</>,
        <>Read the produced cron expression and the next 10 firings.</>,
      ]}
      tips={[
        <>For more control over individual fields, use <L to="cron">Cron Builder</L>.</>,
      ]}
    />
  ),
  "working-days": () => (
    <Doc
      overview={<><strong>Working Days Calculator</strong> counts business days between two dates, skipping weekends and an editable holiday list.</>}
      steps={[
        <>Pick the start and end dates.</>,
        <>Edit the holiday set if relevant.</>,
      ]}
      tips={[
        <>Default presets cover common US / UK holidays; otherwise paste your own list.</>,
      ]}
    />
  ),
  "tz-planner": () => (
    <Doc
      overview={<><strong>Time Zone Meeting Planner</strong> finds overlapping working hours across multiple time zones.</>}
      steps={[
        <>Add the time zones of the participants.</>,
        <>Slide the meeting time to see what each person's local time is.</>,
      ]}
      tips={[
        <>Working-hours bands are configurable per zone — useful when one team is on a 7-3 schedule.</>,
      ]}
    />
  ),
  "bpm-tap": () => (
    <Doc
      overview={<><strong>BPM Tap</strong> measures tempo: tap a key in time with a song, get the beats-per-minute.</>}
      steps={[
        <>Tap the space bar steadily.</>,
        <>The rolling-average BPM displays live.</>,
      ]}
      tips={[
        <>Take 8 or more taps for a stable reading; the early ones get weighted less.</>,
      ]}
    />
  ),
  "rrule": () => (
    <Doc
      overview={<><strong>RRULE Preview</strong> parses an iCalendar RRULE (RFC 5545) and shows the next N occurrences.</>}
      steps={[
        <>Paste an <code>RRULE:</code> string.</>,
        <>Adjust the start date; the schedule renders.</>,
      ]}
      tips={[
        <>RRULE is the format used by Google Calendar / iCal for recurring events. Test edge cases — <code>BYMONTHDAY=31</code> with shorter months, <code>FREQ=WEEKLY;BYDAY=MO,WE,FR</code>, etc.</>,
      ]}
    />
  ),

  // ─── Crypto ─────────────────────────────────────────────────────────────
  "keypair": () => (
    <Doc
      overview={<><strong>RSA / EC Keypair</strong> generates a fresh keypair via WebCrypto and exports both halves in PEM and JWK.</>}
      steps={[
        <>Pick an algorithm (RSA-2048/3072/4096 or P-256/P-384/P-521).</>,
        <>Click <strong>Generate</strong>.</>,
        <>Copy the public and private halves in either format.</>,
      ]}
      tips={[
        <>Keys are generated in your browser and never transmitted — but they're also not persisted. Save them somewhere safe before navigating away.</>,
      ]}
    />
  ),
  "password": () => (
    <Doc
      overview={<><strong>Password / Passphrase Generator</strong> produces random passwords with configurable length and character classes, plus an entropy estimate.</>}
      steps={[
        <>Pick length and character classes (or pick passphrase mode for diceware-style word strings).</>,
        <>Click <strong>Generate</strong>.</>,
      ]}
      tips={[
        <>Entropy below ~80 bits is too weak for anything important. Passphrases give better entropy per memorability.</>,
      ]}
    />
  ),
  "hmac": () => (
    <Doc
      overview={<><strong>HMAC Signer / Verifier</strong> computes an HMAC digest of a message with a shared secret, and verifies received digests.</>}
      steps={[
        <>Pick hash algorithm (SHA-1 / 256 / 384 / 512).</>,
        <>Enter message + secret.</>,
        <>Get the hex or base64 digest.</>,
      ]}
      tips={[
        <>HMAC is what webhook providers (Stripe, GitHub) use to sign payloads — pair this with <L to="webhook">Webhook Tester</L>.</>,
      ]}
    />
  ),
  "kdf": () => (
    <Doc
      overview={<><strong>Key Derivation</strong> stretches a password or shared secret into a key using PBKDF2 or HKDF (via WebCrypto).</>}
      steps={[
        <>Pick PBKDF2 (password-based) or HKDF (key-based).</>,
        <>Enter password / IKM, salt, info, iterations, and output size.</>,
        <>Read hex or base64 output.</>,
      ]}
      tips={[
        <>Use PBKDF2 with ≥600k iterations for password storage. HKDF iterations don't apply — it's a single-pass extract/expand.</>,
      ]}
    />
  ),
  "aes-gcm": () => (
    <Doc
      overview={<><strong>AES-GCM Encrypt / Decrypt</strong> performs password-based AES-256-GCM encryption with PBKDF2 key derivation, all via WebCrypto.</>}
      steps={[
        <>Pick encrypt or decrypt.</>,
        <>Enter the plaintext + password (or ciphertext + password).</>,
      ]}
      tips={[
        <>Output bundle is base64(salt || iv || ciphertext || tag). Decryption verifies the GCM tag — tampering fails loudly.</>,
      ]}
    />
  ),
  "file-hash": () => (
    <Doc
      overview={<><strong>File Hash</strong> computes SHA-1 / SHA-256 / SHA-512 of a dropped file using a streaming WebCrypto digest.</>}
      steps={[
        <>Drag a file onto the drop zone.</>,
        <>Read the hashes in hex.</>,
      ]}
      tips={[
        <>Useful for verifying downloads against a published checksum, or comparing local files to detect change.</>,
      ]}
    />
  ),
  "totp": () => (
    <Doc
      overview={<><strong>TOTP / HOTP</strong> computes time-based (RFC 6238) and counter-based (RFC 4226) one-time codes — the same codes Google Authenticator / Authy show.</>}
      steps={[
        <>Paste a base32 secret.</>,
        <>For TOTP, the current code refreshes with the 30-second window. For HOTP, set a counter.</>,
      ]}
      tips={[
        <>Don't paste a production 2FA secret you actually use elsewhere — local storage doesn't make this a vault.</>,
      ]}
    />
  ),

  // ─── Browser ────────────────────────────────────────────────────────────
  "web-storage": () => (
    <Doc
      overview={<><strong>Web Storage Viewer</strong> lists every key in localStorage and sessionStorage for this origin, lets you edit values inline, and delete keys.</>}
      steps={[
        <>Switch tabs between local / session.</>,
        <>Click a key to view or edit; <strong>×</strong> to delete.</>,
      ]}
      tips={[
        <>UtilSmash's own keys (<code>utilsmash:*</code>) are visible here too — useful for debugging your own preferences.</>,
      ]}
    />
  ),
  "cookies": () => (
    <Doc
      overview={<><strong>Cookie Viewer</strong> lists all cookies on this origin that JavaScript can see (i.e., non-<code>HttpOnly</code>).</>}
      steps={[
        <>The table populates automatically.</>,
        <>Delete any cookie with the row action.</>,
      ]}
      tips={[
        <>For <code>HttpOnly</code> cookies and the full attribute set, you need browser DevTools (Application → Cookies). JavaScript can't see those, by design.</>,
      ]}
    />
  ),
  "cache-storage": () => (
    <Doc
      overview={<><strong>Cache Storage Viewer</strong> lists Cache API entries (typically owned by the service worker) and lets you delete them.</>}
      steps={[
        <>Pick a cache from the dropdown.</>,
        <>Browse cached request/response pairs.</>,
      ]}
      tips={[
        <>UtilSmash's service-worker cache is <code>utilsmash-v1</code> — delete it to force a re-fetch of the shell after a deploy.</>,
      ]}
    />
  ),
  "perf-info": () => (
    <Doc
      overview={<><strong>Browser / Performance Info</strong> dumps everything the browser will tell you about itself: user agent, screen, memory, GPU, codecs, locale.</>}
      steps={[
        <>Open the page; values populate automatically.</>,
      ]}
      tips={[
        <>Useful for filing browser bug reports — copy the JSON block and attach it.</>,
      ]}
    />
  ),
  "webrtc-ice": () => (
    <Doc
      overview={<><strong>WebRTC ICE Inspector</strong> probes for host, server-reflexive (srflx), and relay candidates against a STUN/TURN server.</>}
      steps={[
        <>Optionally provide a STUN/TURN URL and credentials.</>,
        <>Click <strong>Gather</strong>; candidates list as they appear.</>,
      ]}
      tips={[
        <>If only host candidates appear, your STUN server is unreachable. If only relay, host and srflx are blocked — usually corporate firewalls.</>,
      ]}
    />
  ),

  // ─── Web ────────────────────────────────────────────────────────────────
  "magic-bytes": () => (
    <Doc
      overview={<><strong>Mime / Magic-Byte Detector</strong> reads the first few bytes of a file and identifies its type from the magic signature.</>}
      steps={[
        <>Drop a file (or paste hex bytes).</>,
        <>Read the detected MIME type and a confidence note.</>,
      ]}
      tips={[
        <>File extensions can lie; magic bytes don't (much). Useful for checking that uploaded files are what they claim.</>,
      ]}
    />
  ),
  "html-sanitize": () => (
    <Doc
      overview={<><strong>HTML Sanitizer / Preview</strong> runs HTML through DOMPurify and renders the cleaned version next to the diff of what was removed.</>}
      steps={[
        <>Paste raw HTML.</>,
        <>Read the sanitized output, the removed elements/attributes, and a preview render.</>,
      ]}
      tips={[
        <>Default config strips <code>&lt;script&gt;</code>, <code>on*</code> attributes, and dangerous URL schemes. Tighten further if you only allow a whitelist.</>,
      ]}
    />
  ),

  // ─── Misc ───────────────────────────────────────────────────────────────
  "qr": () => (
    <Doc
      overview={<><strong>QR Code</strong> generates a QR code from text or a URL, and scans QR codes from an uploaded image.</>}
      steps={[
        <>For generate: type text and pick error-correction level + size.</>,
        <>For scan: drop an image containing a QR; the decoded text appears.</>,
      ]}
      tips={[
        <>Higher error correction = larger QR but more resilience to print smudges / partial occlusion.</>,
      ]}
    />
  ),
  "barcode": () => (
    <Doc
      overview={<><strong>Barcode Generator</strong> renders 1D barcodes: Code128, EAN, UPC, Code39, ITF, MSI.</>}
      steps={[
        <>Pick a format.</>,
        <>Enter the value; format-specific validation runs live.</>,
        <>Download as SVG or PNG.</>,
      ]}
      tips={[
        <>UPC-A / EAN-13 require valid check digits — the tool computes them for you if you supply the data digits.</>,
      ]}
    />
  ),
  "mermaid": () => (
    <Doc
      overview={<><strong>Mermaid Preview</strong> renders Mermaid diagrams (flowcharts, sequence, gantt, class, state, ER, mindmap, c4) inline.</>}
      steps={[
        <>Pick a diagram type (or start from a sample).</>,
        <>Edit the Mermaid source; the preview re-renders on each change.</>,
      ]}
      tips={[
        <>Mermaid's syntax differs slightly per diagram type — start from the sample and tweak.</>,
        <>Export the rendered SVG with the download button.</>,
      ]}
    />
  ),
  "identicon": () => (
    <Doc
      overview={<><strong>Identicon Generator</strong> produces a deterministic, symmetric avatar from any string (commonly a user ID or email hash).</>}
      steps={[
        <>Type any seed string.</>,
        <>The identicon SVG renders; download as SVG or PNG.</>,
      ]}
      tips={[
        <>Same input always produces the same image. Use this for default avatars before the user uploads a real one.</>,
      ]}
    />
  ),
  "ciphers": () => (
    <Doc
      overview={<><strong>Toy Ciphers</strong> applies classic substitution ciphers and encodings: Morse, NATO phonetic, leet, Atbash, ROT13, Caesar.</>}
      steps={[
        <>Pick a cipher and a direction.</>,
        <>Type or paste; output renders live.</>,
      ]}
      tips={[
        <>These are <em>not</em> for real security. For actual encryption use <L to="aes-gcm">AES-GCM</L>.</>,
      ]}
    />
  ),
};
