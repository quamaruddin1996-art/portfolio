import { renderToString, renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { App, ProjectFacts } from "./App";
import { content as C } from "../content";
import css from "./pages.css?raw";
const P = C.person, url = C.site.url; const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
export const app = () => renderToString(<App />);
const meta = (t: string, d: string, path: string) => `<title>${esc(t)}</title>
<meta name="description" content="${esc(d)}">
<link rel="canonical" href="${url}${path}">
<meta property="og:type" content="${path ? "article" : "website"}"><meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(d)}"><meta property="og:url" content="${url}${path}"><meta property="og:image" content="${url}og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="The MQ-1 Data Engine beside the words: I turn raw data into decisions.">
<meta name="twitter:card" content="summary_large_image">`;
const person = { "@type": "Person", name: P.name, jobTitle: P.role, email: `mailto:${P.email}`, url, sameAs: [P.linkedin], address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressRegion: "Telangana", addressCountry: "IN" }, alumniOf: { "@type": "CollegeOrUniversity", name: C.experience.education.school }, worksFor: { "@type": "Organization", name: "Ferty9 Fertility Center" }, knowsAbout: C.skills.items.map((s) => s.name) };
const ld = (o: object) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...o }).replace(/</g, "\\u003c")}</script>`;
export const head = () => meta(C.site.title, C.site.description, "") + "\n" + ld({ "@type": "ProfilePage", mainEntity: person });
const doc = (up: string, t: string, d: string, path: string, body: ReactNode, extra = "") => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${meta(t, d, path)}<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">${extra}<style>${css.replaceAll("ROOT", up)}</style></head><body>${renderToStaticMarkup(<>{body}</>)}<script>document.querySelector("[data-print]")?.addEventListener("click",function(){print()})</script></body></html>`;
const Nav = ({ up, print }: { up: string; print?: boolean }) => <nav aria-label="Links"><a className="no" href={up}>3D portfolio</a>{!print && <a href={`${up}quick/`}>Quick view</a>}<a href={up + P.resume}>Résumé</a><a href={P.linkedin}>LinkedIn</a><a href={`mailto:${P.email}`}>{P.email}</a>{print && <button data-print type="button">Print or save as PDF</button>}</nav>;
const Quick = () => <><Nav up="../" print /><main><h1>{P.name}</h1><p className="sub"><b>{P.role}</b>, {P.place}. {P.status}.</p><p style={{ marginTop: 12 }}>{C.brief.intro}</p>
  <ul className="nums">{C.impact.items.map((x) => <li key={x.text}><b>{x.number}</b>{x.text}</li>)}</ul>
  <section><h2>Experience</h2>{C.experience.items.map((e) => <article key={e.role}><h3>{e.role}</h3><p className="soft">{e.org}, {e.when}</p><ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul></article>)}</section>
  <section><h2>Projects</h2>{C.projects.map((p) => <article key={p.slug}><h3><a href={`../projects/${p.slug}/`}>{p.name}</a></h3><p className="soft">{p.where}</p><p>{p.problem} {p.built.join(". ")}. Tools: {p.tools}.</p></article>)}</section>
  <section><h2>Skills</h2><p>{C.skills.items.map((s) => s.name).join(", ")}</p></section>
  <div className="two"><section><h2>Certificates</h2><ul>{C.certificates.items.map((c) => <li key={c.name}>{c.name}, {[c.by, c.year].filter(Boolean).join(" ")}</li>)}</ul></section><section><h2>Education</h2><p>{C.experience.education.degree}<br />{C.experience.education.school}<br />{C.experience.education.when}</p></section></div></main></>;
export const pages = (): Record<string, string> => ({ quick: doc("../", `${P.name}, ${P.role}: one-page summary`, C.site.description, "quick/", <Quick />, ld({ "@type": "ProfilePage", mainEntity: person })),
  ...Object.fromEntries(C.projects.map((p) => [`projects/${p.slug}`, doc("../../", `${p.name} | ${P.name}`, `${p.problem} Tools: ${p.tools}.`, `projects/${p.slug}/`, <><Nav up="../../" /><main className="big"><h1>{p.name}</h1><p className="sub soft">{p.where}</p><ProjectFacts p={p} /><a className="btn" href={`../../#p-${p.slug}`}>See it in 3D</a><h2>Other projects</h2><ul>{C.projects.filter((o) => o !== p).map((o) => <li key={o.slug}><a href={`../${o.slug}/`}>{o.name}</a></li>)}</ul></main></>, ld({ "@type": "CreativeWork", name: p.name, description: p.problem, creator: person }))])) });

/** Shown by GitHub Pages for any address that does not exist. Full paths, because it can appear at any depth. */
export const notFound = () => { const up = new URL(url).pathname; return doc(up, `Page not found | ${P.name}`, "This page does not exist.", "", <><Nav up={up} /><main className="big"><h1>Page not found</h1><p className="sub">This link is old or mistyped. Everything is still here:</p><a className="btn" href={up}>Open the portfolio</a><h2>Projects</h2><ul>{C.projects.map((p) => <li key={p.slug}><a href={`${up}projects/${p.slug}/`}>{p.name}</a></li>)}</ul></main></>, '<meta name="robots" content="noindex">').replace(/<link rel="canonical"[^>]*>/, ""); };
