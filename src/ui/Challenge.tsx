/* Pipeline challenge: five modules in the right order, twenty seconds. Works by mouse, touch and keyboard. */
import { useEffect, useRef, useState } from "react"; import { Play, RotateCcw } from "lucide-react"; import { content as C } from "../../content"; import { get, set, useStore } from "../store"; import { goTo } from "../scroll"; import { sound } from "./sound";
const G = C.challenge, N = G.steps.length, T = 20;
export function place(i: number) { const s = get(); if (s.game !== "play") return; if (i === s.placed) { const won = i === N - 1; set({ placed: i + 1, wrong: -1, game: won ? "won" : "play" }); won ? sound.rise() : sound.clunk(); } else if (i > s.placed) { set({ wrong: -1 }); set({ wrong: i }); sound.tick(); } }
export function Challenge() {
  const g = useStore((s) => s.game), n = useStore((s) => s.placed), w = useStore((s) => s.wrong), shot = useStore((s) => s.shot), film = useStore((s) => s.film); const [left, setLeft] = useState(T), [took, setTook] = useState(0), [order, setOrder] = useState([2, 4, 0, 3, 1]); const t0 = useRef(0);
  useEffect(() => { if (g !== "play") return; t0.current = performance.now(); const id = setInterval(() => { const l = T - (performance.now() - t0.current) / 1000; if (l <= 0) { setLeft(0); set({ game: "lost", wrong: -1 }); } else setLeft(l); }, 100); return () => clearInterval(id); }, [g]);
  useEffect(() => { if (g === "won") setTook((performance.now() - t0.current) / 1000); }, [g]);
  useEffect(() => { if (film === "on" && shot !== "challenge" && get().game === "play") set({ game: "ready", placed: 0, wrong: -1 }); }, [shot, film]);
  const start = () => { const o = [0, 1, 2, 3, 4]; do { for (let i = 4; i; i--) { const j = (Math.random() * (i + 1)) | 0; [o[i], o[j]] = [o[j], o[i]]; } } while (o.every((v, i) => v === i)); setOrder(o); setLeft(T); set({ game: "play", placed: 0, wrong: -1 }); sound.tick(); };
  const msg = g === "won" ? `${G.win} You connected it in ${took.toFixed(1)} seconds.` : g === "lost" ? G.lose : g === "play" ? (w >= 0 ? `${G.steps[w].name} cannot come next. ${n ? `What follows ${G.steps[n - 1].name}?` : "Where does the raw data come from?"}` : n ? `${G.steps[n - 1].name} connected. ${G.steps[n - 1].why}` : "Which module comes first?") : "";
  return (<><h2>{G.title}</h2><p>{G.intro}</p>
    <ol className="slots" aria-label="Pipeline so far">{G.steps.map((s, i) => <li key={s.name} className={i < n ? "in" : i === n && g === "play" ? "next" : ""}>{i < n ? s.name : <><span className="vh">Empty slot</span>{i + 1}</>}</li>)}</ol>
    <div className="pick" role="group" aria-label="Modules to connect">{order.map((i) => <button key={i} className={w === i ? "no" : ""} disabled={g !== "play" || i < n} onClick={() => place(i)}>{G.steps[i].name}</button>)}</div>
    <div className="clock" role="timer" aria-label={`${Math.ceil(left)} seconds left`}><i style={{ transform: `scaleX(${g === "ready" ? 1 : left / T})` }} /><b>{g === "ready" ? T : Math.ceil(left)} s</b></div>
    <p className="say" aria-live="polite">{msg}</p>
    <div className="acts"><button className="btn solid" onClick={start}>{g === "ready" ? <Play size={16} aria-hidden /> : <RotateCcw size={16} aria-hidden />}{g === "ready" ? "Start" : "Play again"}</button><button className="link" onClick={() => goTo("projects")}>{G.skip}</button></div></>);
}
