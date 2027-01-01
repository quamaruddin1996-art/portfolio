/* Writes every page as real HTML after the build, so text is readable before any script runs. */
import fs from "node:fs"; import path from "node:path";
const s = await import("../.ssr/entry-server.js"); const f = "dist/index.html"; let h = fs.readFileSync(f, "utf8");
if (!h.includes("<!--app-->") || !h.includes("<!--head-->")) throw new Error("index.html markers are missing");
h = h.replace("<!--head-->", () => s.head()).replace("<!--app-->", () => s.app()); fs.writeFileSync(f, h); const base = h.match(/href="(https:[^"]+)"/)[1]; const urls = [""];
for (const [p, html] of Object.entries(s.pages())) { fs.mkdirSync(path.join("dist", p), { recursive: true }); fs.writeFileSync(path.join("dist", p, "index.html"), html); urls.push(p + "/"); }
fs.writeFileSync("dist/404.html", s.notFound()); fs.writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
fs.writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${base}${u}</loc></url>`).join("")}</urlset>`);
fs.writeFileSync("dist/.nojekyll", ""); fs.rmSync(".ssr", { recursive: true, force: true }); console.log("Pages written:", urls.length);
