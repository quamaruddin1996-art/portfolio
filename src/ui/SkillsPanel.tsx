/* Skills: filter, choose, see where it was used and watch a small working demo. */
import { content as C } from "../../content"; import { set, useStore } from "../store"; import { SkillDemo } from "./SkillDemo"; import { sound } from "./sound";
const S = C.skills;
export function SkillsPanel() {
  const sel = useStore((s) => s.skill), g = useStore((s) => s.group); const s = S.items[sel];
  return (<><h2>{S.title}</h2><p className="tight">{S.intro}</p>
    <div className="seg filters only3d" role="group" aria-label="Filter skills">{[{ id: "", name: "All" }, ...S.groups].map((x) => <button key={x.id} aria-pressed={g === x.id} onClick={() => { set({ group: x.id }); if (s && x.id && s.group !== x.id) set({ skill: -1 }); }}>{x.name}</button>)}</div>
    <div className="chips" role="group" aria-label="Skills">{S.items.map((k, i) => (!g || k.group === g) && <button key={k.name} aria-pressed={i === sel} onClick={() => { set({ skill: i === sel ? -1 : i }); sound.tick(); }}>{k.name}</button>)}</div>
    <div className="detail" aria-live="polite">{s ? <><h3>{s.name}</h3><p>{s.text}</p><p className="note">Connected to: {s.links.map((l) => S.linkNames[l as keyof typeof S.linkNames]).join(", ")}.</p></> : <p className="note only3d">Nothing selected yet. Try Power Query or Row-level security.</p>}</div>{s && <SkillDemo key={s.name} name={s.name} />}
    <dl className="only-flat facts">{S.items.map((k) => <div key={k.name}><dt>{k.name}</dt><dd>{k.text}</dd></div>)}</dl></>);
}
