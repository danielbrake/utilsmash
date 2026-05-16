import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const registry = fs.readFileSync(path.join(root, "src/tools/registry.ts"), "utf8");
const slugs = [...registry.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const imports = [...registry.matchAll(/import\("\.\/pages\/([^"]+)"\)/g)].map((m) => m[1]);

const errors = [];
if (new Set(slugs).size !== slugs.length) errors.push("Duplicate tool slug found.");
if (slugs.length !== imports.length) errors.push(`Tool count (${slugs.length}) does not match lazy import count (${imports.length}).`);

for (const name of imports) {
  const file = path.join(root, "src/tools/pages", `${name}.tsx`);
  if (!fs.existsSync(file)) errors.push(`Missing page file: ${file}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Checked ${slugs.length} tool routes.`);
