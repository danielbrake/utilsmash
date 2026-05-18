import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";

const projectRoot = fs.realpathSync(path.dirname(fileURLToPath(import.meta.url)));

export default defineConfig({
  root: projectRoot,
  plugins: [react(), cloudflare()],
  resolve: {
    alias: {
      "@": path.resolve(projectRoot, "src"),
    },
  },
});