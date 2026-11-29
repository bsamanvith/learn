# Third-party software

The site ships, or runs at build time, these open-source packages. Each keeps its own licence.

| Package | Used for | Licence |
|---|---|---|
| [Astro](https://astro.build) | Builds the static site | MIT |
| [KaTeX](https://katex.org) | Typesets the maths, in the build and in the browser | MIT |
| [remark-math](https://github.com/remarkjs/remark-math), [rehype-katex](https://github.com/remarkjs/remark-math), [unist-util-visit](https://github.com/syntax-tree/unist-util-visit) | Turn Markdown chapters into pages | MIT |
| [ELK (elkjs)](https://github.com/kieler/elkjs) | Lays out the Atlas at build time | EPL-2.0 |
| [Sigma.js](https://www.sigmajs.org) | The Atlas's WebGL whole-library view, loaded only when asked | MIT |
| [graphology](https://graphology.github.io) | The graph Sigma.js draws | MIT |
| [Pagefind](https://pagefind.app) | The site's search index, built after the site; runs in the browser with no server | MIT |
| [Zod](https://zod.dev) | Checks every curriculum file against its schema | MIT |
| [yaml](https://eemeli.org/yaml/) | Reads the curriculum's YAML files | ISC |
| [Newsreader](https://github.com/productiontype/Newsreader), [Public Sans](https://public-sans.digital.gov), [JetBrains Mono](https://www.jetbrains.com/lp/mono/) (via Fontsource) | Typefaces | SIL Open Font License 1.1 |
| [tsx](https://tsx.is), [Vitest](https://vitest.dev), [TypeScript](https://www.typescriptlang.org) | Run and test the tools (development only) | MIT, MIT, Apache-2.0 |

The MCP server in `mcp/` lists its own dependencies in `mcp/package.json`.

Books, papers, courses and videos the chapters cite are listed in `curriculum/references.yaml`. We
link to them and never copy them.
