/* Exploded view: open and close with the slider, turn by dragging, choose a part to read about it. */
import { ArrowRight, RotateCcw } from "lucide-react"; import { content as C } from "../../content"; import { goTo } from "../scroll"; import { set, useStore } from "../store";
export function Inspect() {
  const open = useStore((s) => s.pull), sel = useStore((s) => s.layer), film = useStore((s) => s.film); const l = C.layers.items[sel];
  return (<><h2>{C.layers.title}</h2><p>{C.layers.intro}</p>
    <div className="pull only3d"><label htmlFor="pull">{C.layers.openLabel}</label><input id="pull" type="range" min={0} max={100} value={Math.round(open * 100)} aria-valuetext={`${Math.round(open * 100)} percent open`} onChange={(e) => set({ pull: +e.target.value / 100 })} style={{ "--v": `${open * 100}%` } as any} /><output>{Math.round(open * 100)}%</output><button className="icon" aria-label="Reset the view" onClick={() => { set({ pull: 1, layer: -1, spinReset: Date.now() }); }}><RotateCcw size={18} aria-hidden /></button></div>
    <div className="steps flat" role="group" aria-label="Parts of the machine">{C.layers.items.map((x, j) => <button key={j} aria-pressed={sel === j} onClick={() => set({ layer: sel === j ? -1 : j })}><i>{j + 1}</i><span>{x.name}</span></button>)}</div>
    <div className="partinfo" aria-live="polite">{l ? <><p><b>{l.tools}.</b> {l.part}</p>{film === "on" && <button className="link" onClick={() => goTo("layer" + sel)}>{C.layers.closeUp}<ArrowRight size={17} aria-hidden /></button>}</> : <p className="note only3d">{C.layers.dragHint}</p>}</div></>);
}
