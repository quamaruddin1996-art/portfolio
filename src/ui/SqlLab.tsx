import { useEffect, useRef, useState } from "react"; import { Play } from "lucide-react"; import code from "virtual:code";
import { content as C } from "../../content"; import { inr } from "../data"; import { QUESTIONS } from "../questions"; import { get, set, useStore } from "../store";
type R = { rows: [string, number][]; ms: number; q: number };
export function SqlLab() {
  const q = useStore((s) => s.sqlQ), shot = useStore((s) => s.shot); const [res, setRes] = useState<R | null>(null), [st, setSt] = useState<"" | "busy" | "bad">(""); const warm = useRef(false);
  useEffect(() => { if (!warm.current && ["layer4", "layer5", "dash", "sql"].includes(shot)) { warm.current = true; import("../db").then((m) => m.openDb()).catch(() => {}); } }, [shot]);
  const go = async (i = q) => { setSt("busy"); try { const { run } = await import("../db"); const r = await run(QUESTIONS[i]); setRes({ rows: r.rows, ms: r.ms, q: i }); set({ sqlRows: r.scene, sqlRun: get().sqlRun + 1 }); setSt(""); } catch (e) { console.warn(e); setSt("bad"); } };
  useEffect(() => { if (shot !== "sql" || get().film !== "on" || get().sqlRun) return; const t = setTimeout(() => { if (!get().sqlRun) go(); }, 1100); return () => clearTimeout(t); }, [shot]);
  const Q = QUESTIONS[q], mx = res ? Math.max(...res.rows.map((r) => r[1])) : 1;
  return (<>
    <h2>{C.sql.title}</h2><p>{C.sql.intro}</p>
    <div className="qs" role="group" aria-label="Business question">{QUESTIONS.map((x, i) => <button key={x.q} aria-pressed={i === q} onClick={() => { set({ sqlQ: i }); setRes(null); set({ sqlRows: null, sqlRun: get().sqlRun + 1 }); }}>{x.q}</button>)}</div>
    <div className="acts"><button className="btn solid" onClick={() => go()} disabled={st === "busy"}><Play size={16} aria-hidden />{st === "busy" ? "Running" : "Run query"}</button></div>
    <div className="code" tabIndex={0} role="region" aria-label="SQL query" dangerouslySetInnerHTML={{ __html: code.sql[q] }} />
    <div aria-live="polite" className="res">{st === "bad" && <p>The database could not load. Please check your connection and run it again.</p>}{res && res.q === q && <><p className="ans">{Q.read(res.rows)}</p><table><thead><tr><th scope="col">{Q.col[0]}</th><th scope="col">{Q.col[1]}</th></tr></thead><tbody>{res.rows.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td><i style={{ width: `${(b / mx) * 58}%` }} /><span>{Q.unit === "money" ? inr(b) : b}</span></td></tr>)}</tbody></table></>}</div>
    <p className="note">{C.sql.note}</p>
  </>);
}
