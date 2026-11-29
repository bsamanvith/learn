import { defineConfig } from "astro/config";
import path from "node:path";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import remarkLearn from "./src/plugins/remark-learn.mjs";
import redirects from "./src/integrations/redirects.mjs";

// Served by GitHub Pages at https://bsamanvith.github.io/learn/. Override with BASE=/ for a root deploy.
const base = process.env.BASE ?? "/learn";
// The data layer imports the repo's tools (tools/lib), which find curriculum/ from this.
process.env.LEARN_ROOT ??= path.resolve(import.meta.dirname, "..");

export default defineConfig({
  site: "https://bsamanvith.github.io",
  base,
  trailingSlash: "always",
  integrations: [redirects({ file: path.resolve(import.meta.dirname, "../curriculum/redirects.yaml"), base })],
  markdown: {
    remarkPlugins: [remarkMath, [remarkLearn, { base }]],
    rehypePlugins: [[rehypeKatex, { throwOnError: false, strict: "ignore" }]],
    shikiConfig: { themes: { light: "github-light", dark: "github-dark" }, defaultColor: false },
  },
  vite: {
    // Chapter sources live outside site/.
    server: { fs: { allow: [".."] } },
  },
});
