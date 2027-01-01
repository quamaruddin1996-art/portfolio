/* Shared parts for the project modules */
import * as THREE from "three"; import { Kit, Mats, box, cable, cyl, ext, label, lathe, place, plate, rrPath, rrShape, tube, blob } from "../kit";
const RX = -Math.PI / 2;
/** Removable hardware module: a milled tray with a handle and gold edge contacts */
export function cartridge(M: Mats, W: number, D: number, name: string, floor: "ceramicWarm" | "pcb" | "white" = "ceramicWarm") {
  const g = new THREE.Group(), k = new Kit();
  k.add("ceramic", ext(rrShape(W + 0.7, D + 0.7, 0.5), 0.42, 0.1, 5, 16), { r: [RX, 0, 0], p: [0, -0.32, 0] }); const f = rrShape(W + 0.42, D + 0.42, 0.38); f.holes.push(rrPath(new THREE.Path(), W + 0.1, D + 0.1, 0.26)); k.add("alu", ext(f, 0.14, 0.035, 3, 14), { r: [RX, 0, 0], p: [0, -0.07, 0] }); k.add(floor, ext(rrShape(W + 0.12, D + 0.12, 0.26), 0.08, 0.005, 1), { r: [RX, 0, 0], p: [0, -0.045, 0] });
  k.at({ r: [RX, 0, 0] }, () => { for (const x of [-1, 1]) for (const y of [-1, 1]) k.screw((x * (W + 0.26)) / 2 - x * 0.08, (y * (D + 0.26)) / 2 - y * 0.08, 0.004, 0.06); });
  const z = D / 2 + 0.34; k.add("alu", cable([[-0.9, -0.32, z], [-0.9, -0.32, z + 0.3], [-0.78, -0.32, z + 0.42], [0.78, -0.32, z + 0.42], [0.9, -0.32, z + 0.3], [0.9, -0.32, z]], 0.065, 70, 14)); k.add("rubber", cyl(0.085, 1.1, 24, 0.02), { p: [0, -0.32, z + 0.42], r: [0, 0, Math.PI / 2] });
  k.add("pcb", box(W * 0.6, 0.1, 0.5, 0.01), { p: [0, -0.34, -D / 2 - 0.55] }); for (let i = 0; i < 28; i++) k.add("gold", box((W * 0.56) / 28 - 0.04, 0.11, 0.36, 0.005, 1), { p: [-W * 0.28 + ((i + 0.5) * W * 0.56) / 28, -0.34, -D / 2 - 0.6] });
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.add("rubber", box(0.02, 0.2, 0.05, 0.006, 1), { p: [s * (W / 2 + 0.35), -0.32, -0.5 + i * 0.12] });
  k.add("glow", cyl(0.035, 0.02, 16, 0.004), { p: [W / 2 - 0.1, -0.28, D / 2 + 0.352], r: [Math.PI / 2, 0, 0] });
  g.add(k.build(M)); g.add(place(label(name, 0.17, { weight: 700 }), [-W / 2 + 0.05, -0.3, D / 2 + 0.354])); g.add(place(blob(W * 1.7, D * 1.9, 0.5), [0, -0.56, 0], [RX, 0, 0]));
  return g;
}
export const tree = (k: Kit, x: number, z: number, s = 1) => { k.add("sand", cyl(0.02 * s, 0.18 * s, 8, 0.002), { p: [x, 0.09 * s, z] }); for (const [a, b, r] of [[0, 0.26, 0.11], [0.05, 0.33, 0.08], [-0.05, 0.31, 0.075]]) k.add("leaf", new THREE.IcosahedronGeometry(r * s, 1), { p: [x + a * s, b * s, z + a * s * 0.6] }); };
export const palm = (k: Kit, x: number, z: number, s = 1) => { k.add("sand", cable([[x, 0, z], [x + 0.03 * s, 0.25 * s, z], [x + 0.09 * s, 0.5 * s, z]], 0.016 * s, 10, 7)); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; const g = new THREE.PlaneGeometry(0.3 * s, 0.06 * s, 6, 1); const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const u = p.getX(j) / (0.3 * s) + 0.5; p.setXYZ(j, u * 0.26 * s, 0.06 * s * Math.sin(u * 2.6) - u * u * 0.12 * s, p.getY(j) * (1 - u * 0.7)); } g.computeVertexNormals(); const h = g.clone(); const ix = h.index!.array as any; for (let j = 0; j < ix.length; j += 3) { const q = ix[j]; ix[j] = ix[j + 1]; ix[j + 1] = q; } h.computeVertexNormals(); for (const m of [g, h]) k.add("leaf", m, { p: [x + 0.09 * s, 0.5 * s, z], r: [0, a, 0] }); } };
export const chair = (k: Kit, x: number, y: number, z: number, r: number, s = 1) => k.at({ p: [x, y, z], r: [0, r, 0], s }, () => { k.add("cobaltPaint", box(0.2, 0.035, 0.19, 0.015), { p: [0, 0.2, 0] }); k.add("cobaltPaint", box(0.19, 0.22, 0.03, 0.013), { p: [0, 0.34, -0.09], r: [-0.12, 0, 0] }); k.add("steel", cyl(0.012, 0.16, 8, 0.002), { p: [0, 0.1, 0] }); for (let i = 0; i < 5; i++) k.at({ r: [0, (i / 5) * 6.283, 0] }, () => k.add("steel", box(0.1, 0.012, 0.016, 0.004, 1), { p: [0.05, 0.018, 0] })); });
export const pawn = () => { const k: [number, number][] = [[0.0001, 0], [0.042, 0], [0.046, 0.012], [0.03, 0.06], [0.036, 0.13], [0.018, 0.155], [0.032, 0.185], [0.034, 0.2], [0.026, 0.225], [0.0001, 0.236]]; return lathe(k, 16); };
void [plate, tube];
