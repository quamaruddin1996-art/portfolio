import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { FileText, Mail, Menu, Printer, RotateCcw, Play, Volume2, VolumeX, X, Link2, ArrowUpRight, Check, ScanSearch } from "lucide-react";
import { content as C } from "../content";
import code from "virtual:code";
import { get, set, useStore } from "./store";
import { goTo } from "./scroll";
import { Dashboard } from "./ui/Dashboard";
import { SqlLab } from "./ui/SqlLab";
import { useMotion } from "./ui/motion";
import { sound } from "./ui/sound"; import { Inspect } from "./ui/Inspect"; import { DataLab } from "./ui/DataLab"; import { Challenge } from "./ui/Challenge"; import { SkillsPanel } from "./ui/SkillsPanel"; import { WorldAction } from "./ui/WorldAction";
const Film = lazy(() => import("./film/Film")), Overlay = lazy(() => import("./ui/Overlay").then((m) => ({ default: m.Overlay })));
const P = C.person, ext = { target: "_blank", rel: "noopener" };
export const DEEP = ["layer0", "layer1", "layer2", "layer3", "layer4", "layer5", "dash", "sql", "yourdata", "challenge", "p-business-insights-360", "p-hospitality", "skills", "insights", "contact"];

function Sec({ id, side = "left", len = 1.5, children, cls = "" }: { id: string; side?: string; len?: number; children: ReactNode; cls?: string }) {
  return <section data-shot={id} id={id} className={`sec ${side} ${DEEP.includes(id) ? "deep" : "studio"} ${cls}`} style={{ "--len": len } as any}><div className="stage"><div className="copy">{children}</div></div></section>;
}
const Mailto = ({ children, className }: { children: ReactNode; className?: string }) => <a className={className} href={`mailto:${P.email}`}>{children}</a>;

const CHAPTERS: [string, string][] = [["hero", "Start"], ["brief", C.brief.title], ["impact", "Impact"], ["explode", "Inside the MQ-1"], ["dash", "Live dashboard"], ["sql", C.sql.title], ["yourdata", C.yourData.title], ["challenge", "Pipeline challenge"], ["projects", "Projects"], ["exp2", "Experience"], ["skills", "Skills"], ["certs", "Certificates"], ["insights", "LinkedIn insights"], ["contact", "Contact"]];

const Q = [["auto", "Automatic"], ["high", "High"], ["balanced", "Balanced"], ["lite", "Lite"]] as const;
function Quality() {
  const q = useStore((s) => s.quality), t = useStore((s) => s.tier); if (!t) return null;
  return <fieldset className="quality"><legend>3D quality</legend><div className="seg">{Q.map(([k, n]) => <button key={k} aria-pressed={q === k} onClick={() => { try { localStorage.setItem("mq1-quality", k); } catch { /* private window */ } set({ quality: k }); }}>{n}</button>)}</div><p className="note">{q === "auto" ? `Chosen for this device: ${["", "Lite", "Balanced", "High"][t]}.` : "Your choice is kept on this device."}</p></fieldset>;
}
function Header() {
  const shot = useStore((s) => s.shot), film = useStore((s) => s.film), snd = useStore((s) => s.sound); const deep = film === "on" && DEEP.includes(shot); const dlg = useRef<HTMLDialogElement>(null);
  const go = (id: string) => { dlg.current?.close(); setTimeout(() => goTo(id), 30); };
  return (<>
    <a className="skip" href="#brief" onClick={(e) => { e.preventDefault(); goTo("brief"); }}>Skip to summary</a>
    <header className={deep ? "bar deep" : "bar"}>
      <a className="me" href="#hero" onClick={(e) => { e.preventDefault(); goTo("hero"); }}>{P.name}</a>
      <nav aria-label="Main">
        <span className="links wide">{[["projects", "Projects"], ["exp2", "Experience"], ["skills", "Skills"]].map(([i, n]) => <a key={i} href={`#${i}`} onClick={(e) => { e.preventDefault(); goTo(i); }}>{n}</a>)}</span>
        <span className="links quicklinks"><a href={P.resume} {...ext}>Résumé</a><a href={P.linkedin} {...ext}>LinkedIn</a><Mailto>Email</Mailto></span>
        <a className="btn solid qv" href="quick/">Quick view</a>
        <button className="icon" aria-label="Open menu" onClick={() => dlg.current?.showModal()}><Menu size={22} aria-hidden /></button>
      </nav>
    </header>
    <dialog ref={dlg} className="menu" aria-label="Menu" onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
      <div className="menu-in"><button className="icon close" aria-label="Close menu" onClick={() => dlg.current?.close()}><X size={22} aria-hidden /></button>
        <ul>{CHAPTERS.map(([i, n]) => <li key={i}><a href={`#${i}`} onClick={(e) => { e.preventDefault(); go(i); }}>{n}</a></li>)}</ul>
        <button className="btn ghost" aria-pressed={snd} onClick={() => { const v = !snd; set({ sound: v }); sound.toggle(v); }}>{snd ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}{snd ? "Sound is on" : "Sound is off"}</button><Quality /></div>
    </dialog>
  </>);
}

function Layer({ i }: { i: number }) {
  const l = C.layers.items[i];
  return (<Sec id={`layer${i}`} side={i % 2 ? "right" : "left"} len={1.35} cls="layer">
    <h3>{l.name}</h3><p className="tools">{l.tools}</p><p>{l.text}</p>
    <div className="row" aria-label={`${C.layers.rowNote}: ${l.row.join(", ")}`} role="img">{l.row.map((c, j) => <span key={j} data-scramble={c} className={j === 3 ? `s s${i}` : i === 0 && j > 0 ? "raw" : ""}>{c}</span>)}</div>
    <p className="note">{C.layers.rowNote}: {l.change}.</p>
    {i === 3 && <><div className="code dax" tabIndex={0} role="region" aria-label="Example DAX measures" dangerouslySetInnerHTML={{ __html: code.dax }} /><p className="note">{C.layers.daxNote}</p></>}
    <nav className="steps" aria-label={`Layers, from ${l.name}`}>{C.layers.items.map((x, j) => <button key={j} aria-current={i === j ? "step" : undefined} onClick={() => goTo("layer" + j)}><i>{j + 1}</i><span>{x.name}</span></button>)}</nav>
  </Sec>);
}

function CopyLink({ slug }: { slug: string }) {
  const [ok, setOk] = useState(false);
  return <button className="btn ghost" onClick={async () => { const u = new URL(`projects/${slug}/`, document.baseURI).href; try { await navigator.clipboard.writeText(u); } catch { prompt("Copy this link", u); } setOk(true); setTimeout(() => setOk(false), 2000); }}>{ok ? <Check size={17} aria-hidden /> : <Link2 size={17} aria-hidden />}<span aria-live="polite">{ok ? "Link copied" : "Copy link"}</span></button>;
}
export function ProjectFacts({ p }: { p: (typeof C.projects)[number] }) {
  return <dl className="facts"><dt>Problem</dt><dd>{p.problem}</dd><dt>Data</dt><dd>{p.data}</dd><dt>What I built</dt><dd><ul>{p.built.map((b) => <li key={b}>{b}</li>)}</ul></dd><dt>Tools</dt><dd>{p.tools}</dd><dt>My role</dt><dd>{p.role}</dd>{p.outcome && <><dt>Outcome</dt><dd>{p.outcome}</dd></>}</dl>;
}

/** The technical drawing that stands in for the machine while the 3D loads */
function Boot() {
  return <div className="boot" aria-hidden="true"><svg viewBox="-170 -170 340 330" fill="none"><g className="thin"><path d="M-150 0H150M0 -150V140" strokeDasharray="14 5 3 5" /><path d="M-110 152H110M-110 146V158M110 146V158M-160 -106V106M-166 -106H-154M-166 106H-154" /></g><g className="ln"><rect x="-110" y="-106" width="220" height="212" rx="34" pathLength="1" /><rect x="-101" y="-97" width="202" height="194" rx="27" pathLength="1" /><circle r="82" pathLength="1" /><circle r="72" pathLength="1" /><path d="M-44 -106V-130Q-44 -142 -32 -142H32Q44 -142 44 -130V-106" pathLength="1" /><path d="M-116 106H116V118H-116Z" pathLength="1" />{[[-88, -84], [88, -84], [-88, 84], [88, 84]].map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="7" pathLength="1" />)}</g><g className="tick">{Array.from({ length: 60 }, (_, i) => <path key={i} d={i % 5 ? "M0 -72V-67" : "M0 -72V-62"} transform={`rotate(${i * 6})`} style={{ animationDelay: `${i * 22}ms` }} />)}</g></svg><p>Starting the MQ-1</p></div>;
}
function XrayButton() {
  const on = useStore((s) => s.xray); return <div className="xr only3d"><button className="link" aria-pressed={on} onClick={() => { set({ xray: !on }); sound.tick(); }}><ScanSearch size={20} aria-hidden />{on ? C.hero.xrayOff : C.hero.xrayOn}</button>{on && <p className="note">{C.hero.xrayHint}</p>}</div>;
}
function Certs() {
  const sel = useStore((s) => s.cert);
  return (<Sec id="certs" len={1.8}><h2>{C.certificates.title}</h2><p>{C.certificates.intro}</p>
    <ol className="certs">{C.certificates.items.map((c, i) => <li key={c.name}><button aria-pressed={i === sel} onClick={() => { set({ cert: i === sel ? -1 : i }); if (i !== sel && innerWidth < 820 && get().film === "on") goTo("certs"); }}><b>{c.name}</b><span>{[c.by, c.year].filter(Boolean).join(", ")}</span></button></li>)}</ol></Sec>);
}

export function App() {
  const [auto, setAuto] = useState(0); const E = C.experience; const q = useStore((s) => s.quality); const tier = auto && ({ auto, high: 3, balanced: 2, lite: 1 } as Record<string, number>)[q];
  useMotion(); useEffect(() => { set({ tier }); }, [tier]);
  useEffect(() => {
    const h = document.documentElement; if (!h.classList.contains("gl")) return; set({ film: "loading" }); let dead = false; try { const k = localStorage.getItem("mq1-quality"); if (k && ["high", "balanced", "lite"].includes(k)) set({ quality: k as any }); } catch { /* private window */ }
    (async () => { const q = new URLSearchParams(location.search).get("tier"); let t = q ? +q : 0;
      if (!t) { t = 2; try { const { getGPUTier } = await import("detect-gpu"); const g = await Promise.race([getGPUTier({ benchmarksURL: new URL("benchmarks", document.baseURI).href }), new Promise<any>((r) => setTimeout(() => r(null), 900))]); if (g) t = g.isMobile ? (g.tier >= 3 ? 2 : 1) : Math.max(1, Math.min(3, g.tier)); else if (matchMedia("(pointer:coarse)").matches) t = 1; } catch { /* keep the middle setting */ } }
      await Promise.race([document.fonts.load('600 40px "Archivo Variable"'), new Promise((r) => setTimeout(r, 1500))]); if (!dead) setAuto(t); })();
    return () => { dead = true; };
  }, []);
  const fail = () => { const h = document.documentElement; h.classList.remove("gl", "film-on"); h.classList.add("no3d"); setAuto(0); set({ film: "off" }); };
  return (<>
    <div id="film" aria-hidden="true">{tier > 0 && <Suspense><Boundary onFail={fail}><Film key={tier} tier={tier} onFail={fail} /></Boundary></Suspense>}</div>
    {tier > 0 && <Suspense><Overlay key={tier} /></Suspense>}
    <Boot />
    <Header />
    <main id="main">
      <Sec id="hero" len={1.6}><h1>{C.hero.headline}</h1><p className="lead">{C.hero.text}</p>
        <div className="acts"><a className="btn solid big" href="#projects" onClick={(e) => { e.preventDefault(); goTo("projects"); }}>{C.hero.projects}</a><a className="btn ghost big" href={P.resume} {...ext}>{C.hero.resume}</a><a className="btn ghost big" href={P.linkedin} {...ext}>{C.hero.linkedin}</a></div><XrayButton /></Sec>
      <Sec id="brief" side="right" len={1.8}><h2>{C.brief.title}</h2><p>{C.brief.intro}</p>
        <dl className="facts">{C.brief.rows.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}<div><dt>Contact</dt><dd><Mailto>{P.email}</Mailto></dd></div></dl>
        <div className="acts"><a className="btn solid" href={P.resume} {...ext}><FileText size={18} aria-hidden />{C.hero.resume}</a><a className="btn ghost" href="quick/"><Printer size={18} aria-hidden />Quick view</a></div></Sec>
      <Sec id="impact" side="full" len={1.7}><h2>{C.impact.title}</h2><ul className="nums">{C.impact.items.map((x) => <li key={x.text}><b>{x.number}</b><span>{x.text}</span></li>)}</ul></Sec>
      <Sec id="explode" side="top" len={2}><Inspect /></Sec>
      {C.layers.items.map((_, i) => <Layer key={i} i={i} />)}
      <Sec id="dash" len={2} cls="lab"><Dashboard /></Sec>
      <Sec id="sql" len={2} cls="lab"><SqlLab /></Sec>
      <Sec id="yourdata" side="right" len={2} cls="lab"><DataLab /></Sec>
      <Sec id="challenge" len={1.9} cls="lab"><Challenge /></Sec>
      <Sec id="projects" len={1.5}><h2>{C.projectsIntro.title}</h2><p>{C.projectsIntro.text}</p><ul className="plist">{C.projects.map((p) => <li key={p.slug}><a href={`#p-${p.slug}`} onClick={(e) => { e.preventDefault(); goTo("p-" + p.slug); }}><b>{p.short}</b><span>{p.where}</span></a></li>)}</ul></Sec>
      {C.projects.map((p, i) => <Sec key={p.slug} id={`p-${p.slug}`} side={i % 2 ? "right" : "left"} len={1.9} cls="proj"><h2>{p.name}</h2><p className="where">{p.where}</p><WorldAction p={p} /><ProjectFacts p={p} /><div className="acts"><a className="btn solid" href={`projects/${p.slug}/`}>Project page<ArrowUpRight size={17} aria-hidden /></a><CopyLink slug={p.slug} /></div><p className="note only3d">{p.scene}</p></Sec>)}
      {E.items.map((x, i) => <Sec key={x.version} id={i ? "exp1" : "exp2"} side={i ? "left" : "right"} len={1.6}>{i === 0 ? <><h2>{E.title}</h2><p>{E.intro}</p></> : null}<h3 className="ver">Release {x.version}</h3><p className="tools">{x.role}</p><p className="where">{x.org}<br />{x.when}</p><ul className="pts">{x.points.map((q) => <li key={q}>{q}</li>)}</ul>{i === 1 && <div className="edu"><h3>Education</h3><p>{E.education.degree}, {E.education.school}, {E.education.when}</p></div>}</Sec>)}
      <Sec id="skills" len={2.2} cls="lab"><SkillsPanel /></Sec><Certs />
      <Sec id="insights" side="right" len={1.6}><h2>{C.insights.title}</h2><ul className="topics">{C.insights.items.map((t, i) => <li key={t.title}><a data-topic href={t.url || P.linkedinPosts} {...ext} onPointerEnter={() => set({ hover: i })} onPointerLeave={() => set({ hover: -1 })} onFocus={() => set({ hover: i })} onBlur={() => set({ hover: -1 })}><b>{t.title}</b><ArrowUpRight size={20} aria-hidden /></a></li>)}</ul></Sec>
      <Sec id="contact" len={2.6}><h2 className="huge">{C.contact.title}</h2><p>{C.contact.text}</p><p className="mail"><Mailto>{P.email}</Mailto></p><div className="acts"><a className="btn solid big" href={P.resume} {...ext}><FileText size={18} aria-hidden />Résumé</a><a className="btn ghost big" href={P.linkedin} {...ext}>LinkedIn</a><Mailto className="btn ghost big"><Mail size={18} aria-hidden />Email me</Mailto></div><p className="note">{P.place}. {P.status}.</p></Sec>
    </main>
    <nav className="dock" aria-label="Quick links"><a href="quick/">Quick view</a><a href={P.resume} {...ext}>Résumé</a><a href={P.linkedin} {...ext}>LinkedIn</a><Mailto>Email</Mailto></nav>
  </>);
}
void [get, RotateCcw, Play];

import { Component } from "react";
class Boundary extends Component<{ children: ReactNode; onFail: () => void }, { bad: boolean }> {
  state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } componentDidCatch() { this.props.onFail(); } render() { return this.state.bad ? null : this.props.children; }
}
