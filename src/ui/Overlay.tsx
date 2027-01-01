/* Precise drawing on top of the film: the X-ray ring and the technical labels. Decorative, so hidden from screen readers. */
import { useEffect, useRef } from "react"; import * as THREE from "three"; import { content as C } from "../../content"; import { MARKS } from "../film/marks"; import type { Director } from "../film/director"; import { get } from "../store";
const v = new THREE.Vector3();
export function Overlay() {
  const ring = useRef<HTMLDivElement>(null), tag = useRef<HTMLSpanElement>(null), pins = useRef<HTMLDivElement>(null);
  useEffect(() => { let d: Director | undefined; const wait = () => { const now = (window as any).__film as Director | undefined; if (!now || now === d) return; d = now;
    let last = 0; d.onLens = (l) => { const r = ring.current; if (!r) return; r.style.opacity = String(l.a); if (l.a < 0.01) return; r.style.transform = `translate(${l.x}px,${l.y}px)`; r.style.setProperty("--r", l.r + "px"); const n = performance.now(); if (n - last > 120 && tag.current) { last = n; const i = d!.layerAt(l.x, l.y); tag.current.textContent = i < 0 ? "MQ-1" : C.layers.items[i].name; } };
    d.onFrame = (f) => { const p = pins.current; if (!p) return; const m = get().shot.match(/^layer(\d)$/); const i = m ? +m[1] : -1, calm = Math.abs(f.T - f.Tt) < 0.02 && f.Tt % 1 === 0; p.style.opacity = i >= 0 && calm ? "1" : "0"; if (i < 0) return; const L = f.engine.L[i]; const copy = document.querySelector(`#layer${i} .copy`)!.getBoundingClientRect();
      for (let q = 0; q < 3; q++) { const e = p.children[q] as HTMLElement, a = MARKS[i][q], t = C.layers.items[i].marks[q]; if (!a || !t) { e.style.display = "none"; continue; } v.set(a[0], a[1], a[2]); L.localToWorld(v).project(f.cam); const x = (v.x * 0.5 + 0.5) * f.w, y = (0.5 - v.y * 0.5) * f.h, dx = a[3], dy = a[4]; const b = e.children[1] as HTMLElement; if (b.textContent !== t) b.textContent = t; const w = b.offsetWidth, lx = dx < 0 ? x + dx - w : x + dx, hit = lx + w > f.w - 12 || lx < 12 || y + dy < 76 || (lx < copy.right + 8 && lx + w > copy.left - 8); e.style.display = hit ? "none" : "";
        e.style.transform = `translate(${x}px,${y}px)`; const s = e.children[0] as SVGElement; const ln = s.children[0]; ln.setAttribute("d", `M0 0 L${dx * 0.55} ${dy} L${dx} ${dy}`); b.style.transform = `translate(${dx < 0 ? dx - w - 7 : dx + 7}px,${dy}px) translateY(-50%)`; } }; };
    wait(); const id = setInterval(wait, 250); return () => { clearInterval(id); if (d) { d.onLens = undefined; d.onFrame = undefined; } }; }, []);
  return (<div className="overlay" aria-hidden="true">
    <div className="lens" ref={ring}><svg viewBox="-110 -110 220 220"><circle r="100" /><circle r="106" className="thin" strokeDasharray="1.2 4.35" />{[0, 90, 180, 270].map((a) => <path key={a} d="M0 -110V-94" transform={`rotate(${a})`} />)}</svg><span ref={tag}>MQ-1</span></div>
    <div className="pins" ref={pins}>{[0, 1, 2].map((i) => <div key={i} className="pin"><svg width="1" height="1"><path /><circle r="4" /></svg><b /></div>)}</div>
  </div>);
}
