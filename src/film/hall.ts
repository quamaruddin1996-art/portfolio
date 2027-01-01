/* The inner wall of the machine: ribs, conduits, vents and two slow cooling fans behind every dark scene. */
import * as THREE from "three";
import { Kit, Mats, box, circ, cyl, ext, fibres, flowMaterial, lathe, plate, rng, rrPath, rrShape, tube } from "./kit";
const X90 = [Math.PI / 2, 0, 0];
let src: { g: THREE.Group; fans: THREE.Group } | null = null;
function build(M: Mats, tier: number) {
  const k = new Kit(), N = tier >= 2 ? 11 : 7, P = 2.7, H = 11, rn = rng(77);
  for (let i = 0; i < N; i++) { const x = (i - (N - 1) / 2) * P, port = i % 4 === 1;
    k.at({ p: [x, 0, 0] }, () => {
      const q = rrShape(P - 0.22, H, 0.16); if (port) q.holes.push(circ(1.02, 0, 0.9)); k.add("dark", ext(q, 0.16, 0.03, 2, 28));
      // rib with bolts
      k.add("aluDark", box(0.2, H + 1, 0.55, 0.05, 2), { p: [P / 2, 0, 0.16] }); k.add("glow", box(0.022, H * 0.62, 0.02, 0.006, 1), { p: [P / 2, 0.4, 0.445] }); for (let j = 0; j < 5; j++) k.screw(P / 2 - 0.06, -3.4 + j * 1.7, 0.44, 0.03);
      if (port) { k.add("aluDark", tube(1.2, 1.0, 0.3, 56, 0.04), { p: [0, 0.9, 0.08], r: X90 }); k.add("dark", cyl(1.05, 0.05, 48), { p: [0, 0.9, -0.3], r: X90 }); for (let j = 0; j < 8; j++) k.screw(Math.cos(j * 0.7854) * 1.1, 0.9 + Math.sin(j * 0.7854) * 1.1, 0.235, 0.035); k.add("glow", new THREE.TorusGeometry(0.99, 0.012, 6, 72), { p: [0, 0.9, 0.16] }); }
      else { const y = 1.9 - rn() * 0.8; for (let j = 0; j < 9; j++) k.add("dark", box(1.5, 0.05, 0.14, 0.02, 1), { p: [0, y - j * 0.15, 0.13], r: [0.6, 0, 0] }); k.add("pcb", plate(1.7, 1.25, 0.05, 0.08), { p: [0, y - 2.35, 0.12] }); for (let j = 0; j < 4; j++) k.ic(-0.55 + j * 0.37, y - 2.2, 0.145, 0.26, 0.3, 5, 0.06); for (let j = 0; j < 6; j++) k.can(-0.6 + j * 0.24, y - 2.75, 0.145, 0.07, 0.17); }
      k.add("dark", box(P - 0.5, 0.5, 0.3, 0.06), { p: [0, -3.1, 0.1] }); k.add("glowGold", box(0.1, 0.03, 0.02, 0.006, 1), { p: [0.7, -3.0, 0.26] }); k.add("glow", box(0.3, 0.03, 0.02, 0.006, 1), { p: [0.35, -3.0, 0.26] });
    }); }
  const W = N * P; for (const [y, r, m] of [[4.0, 0.13, "blueMetal"], [4.3, 0.09, "copper"]] as const) { k.add(m, cyl(r, W, 20), { p: [0, y, 0.55], r: [0, 0, Math.PI / 2] }); for (let i = 0; i < N; i++) k.add("aluDark", tube(r * 1.35, r * 0.98, 0.16, 20, 0.02), { p: [(i - (N - 1) / 2) * P + 0.9, y, 0.55], r: [0, 0, Math.PI / 2] }); }
  const g = k.build(M, { cast: false, receive: false });
  g.add(fibres([0, 1, 2, 3, 4].map((i) => ({ pts: [[-W / 2, 3.5 + i * 0.05, 0.5], [-W / 4, 3.47 + i * 0.05, 0.6], [W / 4, 3.53 + i * 0.05, 0.6], [W / 2, 3.5 + i * 0.05, 0.5]], r: 0.014, seg: 40 })), flowMaterial({ base: 0x1a3690, hot: 0x6f9bff, speed: 2.4, gap: 4, power: 2 }), 6));
  const f = new Kit(); f.add("aluDark", lathe([[0.24, -0.1], [0.24, 0.05], [0.16, 0.18], [0.0001, 0.2]], 32), { r: X90 }); const b = new THREE.PlaneGeometry(0.74, 0.5, 8, 4), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.74 + 0.5, v = p.getY(i); p.setXYZ(i, 0.2 + u * 0.76, v * 0.75 + u * u * 0.18, v * (0.75 - u * 0.4)); } b.computeVertexNormals(); for (let i = 0; i < 7; i++) f.add("mesh", b, { r: [0, 0, (i / 7) * 6.283] }); const fan = f.build(M, { cast: false, receive: false }); const fans = new THREE.Group();
  for (let i = 1; i < N; i += 4) { const c = fan.clone(); c.position.set((i - (N - 1) / 2) * P, 0.9, -0.05); fans.add(c); } void rrPath;
  return { g, fans };
}
/** Two copies share the same geometry; each has its own fade */
export const dropHall = () => { src?.g.traverse((o: any) => o.geometry?.dispose()); src = null; };
export function makeHall(M: Mats, tier: number) {
  src ??= build(M, tier); const root = new THREE.Group(), body = src.g.clone(), fans = src.fans.clone(); root.add(body, fans); const own = new Map<THREE.Material, THREE.Material>(); const mats: any[] = [];
  root.traverse((o: any) => { if (!o.isMesh) return; let m = own.get(o.material); if (!m) { m = o.material.clone() as THREE.Material; if ((m as any).uniforms) { (m as any).uniforms = { ...(o.material as any).uniforms, uAlpha: { value: 1 } }; } else { const s = m as THREE.MeshStandardMaterial; s.userData.e = s.emissiveIntensity * 0.3; if (s.color) s.color.multiplyScalar(0.55); s.envMapIntensity = 0.45; s.bumpMap = s.roughnessMap = s.normalMap = null; } m.transparent = true; own.set(o.material, m); mats.push(m); } o.material = m; o.renderOrder = -5; o.raycast = () => {}; });
  root.visible = false;
  return { root, fade(a: number) { root.visible = a > 0.01; if (!root.visible) return; for (const m of mats) { if (m.uniforms) m.uniforms.uAlpha.value = a * 0.7; else { m.opacity = a; m.emissiveIntensity = (m.userData.e ?? 0) * a; } } }, spin(d: number) { fans.children.forEach((c, i) => (c.rotation.z += d * (i % 2 ? -0.7 : 0.9))); } };
}
