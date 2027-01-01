/* One small shared state between the page and the 3D film. */
import { useSyncExternalStore } from "react";
export type State = {
  film: "off" | "loading" | "on"; 
  layer: number; skill: number; cert: number; month: number; centre: number; service: number; measure: "revenue" | "patients"; view: "3d" | "2d";
  sqlQ: number; sqlRun: number; sqlRows: SqlScene | null; hover: number; shot: string; sound: boolean; menu: boolean; /** what the intake film needs: how many rows were clean, fixed or repeated, and the finished chart */ csv: { clean: number; fixed: number; dup: number; kinds: string[]; items: { name: string; value: number }[] } | null; csvRun: number; /** pipeline challenge */ game: "ready" | "play" | "won" | "lost"; placed: number; wrong: number; journey: number; demand: number; period: number; bi: number; sortBy: "month" | "high" | "low"; who: number; group: string; xray: boolean; /** how far the exploded view is open, 0 to 1 */ pull: number; spinReset: number; tier: number; quality: "auto" | "high" | "balanced" | "lite";
};
/** What the SQL lab film needs to know: real answers from the real query */
export type SqlScene = { rows: { keep: boolean; group: number }[]; groups: { name: string; value: number }[]; join: boolean };
let s: State = { film: "off", layer: -1, skill: -1, cert: -1, month: -1, centre: -1, service: -1, measure: "revenue", view: "3d", sqlQ: 0, sqlRun: 0, sqlRows: null, hover: -1, shot: "hero", sound: false, menu: false, csv: null, csvRun: 0, game: "ready", placed: 0, wrong: -1, journey: 0, demand: 55, period: 3, bi: 2, sortBy: "month", who: 0, group: "", xray: false, pull: 1, spinReset: 0, tier: 0, quality: "auto" };
const subs = new Set<() => void>();
export const get = () => s;
export const set = (p: Partial<State>) => { let ch = false; for (const k in p) if ((s as any)[k] !== (p as any)[k]) ch = true; if (!ch) return; s = { ...s, ...p }; subs.forEach((f) => f()); };
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useStore = <T,>(f: (s: State) => T): T => useSyncExternalStore(sub, () => f(s), () => f(s));
