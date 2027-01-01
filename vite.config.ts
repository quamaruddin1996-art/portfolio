import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { createHighlighter } from "shiki";
import { content } from "./content.ts";
import { QUESTIONS } from "./src/questions.ts";

/* Colours the SQL and DAX code while building, so visitors download no highlighter. */
function code(): Plugin {
  return { name: "code", resolveId: (id) => (id === "virtual:code" ? "\0code" : null), async load(id) {
    if (id !== "\0code") return; const h = await createHighlighter({ themes: ["github-dark-high-contrast"], langs: ["sql", "dax"] }); const f = (c: string, lang: string) => h.codeToHtml(c, { lang, theme: "github-dark-high-contrast" }).replace(/ style="background-color[^"]*"/, "");
    const out = { sql: QUESTIONS.map((q) => f(q.sql, "sql")), dax: f(content.layers.dax, "dax") }; h.dispose(); return `export default ${JSON.stringify(out)}`;
  } };
}
/* Quick view and project pages during "npm run dev". The build writes them as real files. */
function pages(): Plugin {
  return { name: "pages", configureServer(s) { s.middlewares.use(async (q, r, next) => { const p = (q.url ?? "").split("?")[0].replace(new URL(content.site.url).pathname, "/"); const m = p.match(/^\/(quick|projects\/[\w-]+)\/?$/); if (!m) return next(); try { const e = await s.ssrLoadModule("/src/entry-server.tsx"); const html = e.pages()[m[1]]; if (!html) return next(); if (!p.endsWith("/")) { r.statusCode = 302; r.setHeader("Location", new URL(content.site.url).pathname + p.slice(1) + "/"); return r.end(); } r.setHeader("Content-Type", "text/html"); r.end(html); } catch (x) { next(x); } }); } };
}
/* The address after the domain name comes from site.url in content.ts: /portfolio/ on GitHub, / on your own domain. */
const base = new URL(content.site.url).pathname;
export default defineConfig(({ isSsrBuild }) => ({
  base, plugins: [react(), code(), pages()],
  build: { target: "es2022", chunkSizeWarningLimit: 1600, copyPublicDir: !isSsrBuild },
  ssr: isSsrBuild ? { noExternal: true } : {}, // only for the build: the preview server cannot inline React
}));
