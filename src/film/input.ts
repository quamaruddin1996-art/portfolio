/* Mouse, touch and click on the machine. The canvas never blocks page scrolling. */
import type { Director } from "./director";
import { get, set } from "../store";
import { goTo } from "../scroll";
const UI = "a,button,input,select,textarea,label,dialog,table,pre,summary,[data-ui]";
export function bindInput(d: Director) {
  let sx = 0, sy = 0, drag: "" | "spin" | "turn" = "", lx = 0, moved = 0, hoverT = 0;
  const free = (e: Event) => !(e.target as HTMLElement)?.closest?.(UI);
  const mv = (e: PointerEvent) => {
    d.mouse.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)); if (e.pointerType !== "mouse") d.mouse.multiplyScalar(0.4);
    if (get().xray && get().shot === "hero") { d.lens.tx = e.clientX; d.lens.ty = e.clientY; d.lens.hot = performance.now(); }
    if (drag === "turn") { d.turnV = ((e.clientX - lx) / innerWidth) * 190; d.turn += ((e.clientX - lx) / innerWidth) * 3.4; lx = e.clientX; moved += 1; }
    else if (drag) { moved += Math.abs(e.clientX - lx); d.spinV = ((e.clientX - lx) / innerWidth) * 60; lx = e.clientX; }
    else if (e.pointerType === "mouse" && performance.now() - hoverT > 70) { hoverT = performance.now(); let on = false; if (free(e)) { const r: any = d.hit(e.clientX, e.clientY); on = r.layer >= 0 || (r.st?.hover ? r.st.hover(r.h ?? null) : !!r.h); } document.documentElement.style.cursor = on ? "pointer" : ""; }
  };
  const dn = (e: PointerEvent) => { sx = lx = e.clientX; sy = e.clientY; moved = 0; const s = get().shot; drag = !free(e) ? "" : s === "hero" && !get().xray ? "spin" : s === "explode" ? "turn" : ""; if (get().xray && s === "hero" && free(e)) { d.lens.tx = e.clientX; d.lens.ty = e.clientY; d.lens.hot = performance.now(); } };
  const up = (e: PointerEvent) => { drag = ""; if (!free(e) || Math.hypot(e.clientX - sx, e.clientY - sy) > 8 || document.querySelector("dialog[open]")) return; const r: any = d.hit(e.clientX, e.clientY); if (r.layer >= 0) { if (get().shot === "explode") set({ layer: get().layer === r.layer ? -1 : r.layer }); else goTo("layer" + r.layer); } else if (r.h) r.st.pick?.(r.h); };
  const cancel = () => { drag = ""; };
  const res = () => { d.dirty = true; };
  addEventListener("pointermove", mv, { passive: true }); addEventListener("pointerdown", dn, { passive: true }); addEventListener("pointerup", up); addEventListener("pointercancel", cancel); addEventListener("resize", res);
  return () => { removeEventListener("pointermove", mv); removeEventListener("pointerdown", dn); removeEventListener("pointerup", up); removeEventListener("pointercancel", cancel); removeEventListener("resize", res); };
}
