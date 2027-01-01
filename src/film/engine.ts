/* The MQ-1 itself. Its axis is Z and the display faces +Z. Six layers slide apart along that axis. */
import * as THREE from "three";
import { Kit, Mats, box, cable, canvas, circ, clamp, cyl, damp, ext, fibres, flowMaterial, label, lathe, lerp, place, plate, rng, route, rrPath, rrShape, ss, tex, traces, tube, blob, woven, see, seeAll, xray } from "./kit";
import { reportFace, rowFace, wordFace } from "./screens";

const X90: [number, number, number] = [Math.PI / 2, 0, 0];
const S = 2.4, R = 0.62; // section size and corner radius
export const Z0 = [-1.62, -0.86, -0.1, 0.52, 1.12, 1.52]; // assembled position of each layer
export const GAP = 1.95;
export const zExp = (i: number) => (i - 2.5) * GAP;

export type Engine = ReturnType<typeof makeEngine>;

export function makeEngine(M: Mats, tier: number, rows: string[][]) {
  const X = seeAll(M); // the outer skin: these parts vanish inside the X-ray lens
  const root = new THREE.Group(); const L = Array.from({ length: 6 }, () => { const g = new THREE.Group(); root.add(g); return g; });
  const spin: { o: THREE.Object3D; v: number; ax: "x" | "y" | "z" }[] = [];
  const flow = flowMaterial({ base: 0x3b62d8, hot: 0x5f8cff, speed: 1.1, gap: 1.5, power: 3.4 });
  const goldFlow = flowMaterial({ base: 0xb98832, hot: 0x6f9bff, speed: 0.8, gap: 1.2, power: 4 });
  const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  const add = (i: number, k: Kit) => { const g = k.build(M); L[i].add(g); return g; };
  const lab = (i: number, t: string, h: number, p: number[], r: number[] = [0, 0, 0], o = {}) => { const m = place(label(t, h, o), p, r); L[i].add(m); return m; };

  /* ---- 0. INPUT PORTS ---- */
  {
    const k = new Kit();
    k.add("ceramic", ext(rrShape(S, S, R), 0.42, 0.09, 6, 20));
    k.add("alu", ext(rrShape(S * 0.985, S * 0.985, R * 0.98), 0.08, 0.02, 2, 20), { p: [0, 0, 0.24] });
    // front side, seen when open: backplane board
    k.add("pcb", plate(1.9, 1.9, 0.05, 0.3), { p: [0, 0, 0.3] });
    corners.forEach(([x, y]) => { k.screw(x * 0.82, y * 0.82, 0.335, 0.05); });
    for (let i = 0; i < 3; i++) { k.ic(-0.55 + i * 0.55, 0.42, 0.325, 0.36, 0.36, 8, 0.05, 4); for (let j = 0; j < 4; j++) k.smd(-0.7 + i * 0.55 + j * 0.1, 0.13, 0.325, Math.PI / 2); }
    for (let i = 0; i < 5; i++) k.can(-0.6 + i * 0.3, -0.62, 0.325, 0.06, 0.15);
    k.add("rubber", box(1.3, 0.16, 0.12, 0.02), { p: [0, -0.3, 0.38] });
    for (let i = 0; i < 24; i++) for (const j of [0, 1]) k.add("gold", new THREE.BoxGeometry(0.018, 0.018, 0.1), { p: [-0.6 + i * 0.052, -0.33 + j * 0.06, 0.45] });
    // rear side: recessed port field (faces -Z)
    k.at({ p: [0, 0, -0.21], r: [0, Math.PI, 0] }, () => {
      const holes = [-0.52, 0, 0.52].map((y) => rrPath(new THREE.Path(), 1.36, 0.34, 0.06, 0.0, y));
      k.add("alu", plate(1.74, 1.68, 0.06, 0.18, 0.018, holes), { p: [0, 0, 0.02] });
      k.add("rubber", plate(1.6, 1.55, 0.02, 0.1), { p: [0, 0, -0.005] });
      corners.forEach(([x, y]) => k.screw(x * 0.79, y * 0.76, 0.055, 0.035));
      // REST APIs: three network jacks
      for (let i = 0; i < 3; i++) k.at({ p: [-0.45 + i * 0.45, 0.52, 0.03] }, () => {
        k.add("steel", plate(0.32, 0.27, 0.07, 0.02, 0.01, [rrPath(new THREE.Path(), 0.24, 0.17, 0.02, 0, -0.01)]));
        for (let j = 0; j < 8; j++) k.add("gold", new THREE.BoxGeometry(0.012, 0.05, 0.02), { p: [-0.077 + j * 0.022, 0.045, 0] });
        k.add("glow", new THREE.CircleGeometry(0.012, 10), { p: [-0.12, 0.112, 0.037] }); k.add("glowGold", new THREE.CircleGeometry(0.012, 10), { p: [0.12, 0.112, 0.037] });
      });
      // MySQL: round multi-pin connector pair
      for (const x of [-0.34, 0.34]) k.at({ p: [x, 0, 0.04] }, () => {
        k.add("gold", tube(0.15, 0.115, 0.1, 36), { r: X90 }); k.add("rubber", cyl(0.115, 0.04, 28), { r: X90 });
        for (let j = 0; j < 7; j++) { const a = (j / 6) * Math.PI * 2, q = j === 6 ? 0 : 0.066; k.add("gold", cyl(0.012, 0.08, 10, 0.003), { p: [Math.cos(a) * q, Math.sin(a) * q, 0.03], r: X90 }); }
      });
      // Excel: file slots
      for (let i = 0; i < 4; i++) k.at({ p: [-0.45 + i * 0.3, -0.52, 0.03] }, () => {
        k.add("steel", plate(0.22, 0.1, 0.06, 0.045, 0.01, [rrPath(new THREE.Path(), 0.175, 0.055, 0.025)]));
        k.add("gold", new THREE.BoxGeometry(0.14, 0.012, 0.04));
      });
    });
    add(0, k);
    const rp = [0, Math.PI, 0];
    const wh = { color: "#ffffff", weight: 700 }; lab(0, "REST API", 0.09, [0.66, 0.765, -0.264], rp, wh); lab(0, "MySQL", 0.09, [0.66, 0.245, -0.264], rp, wh); lab(0, "Excel", 0.09, [0.66, -0.275, -0.264], rp, wh);
    // cables plugged into the back
    const c = new Kit();
    const plug = (x: number, y: number, r: number, mk: "rubber" | "ceramicWarm" | "cobaltPaint", out: number[][]) => { const wv = ({ rubber: "braidK", ceramicWarm: "braidW", cobaltPaint: "braidB" } as const)[mk];
      c.add(mk, lathe([[0.001, 0], [r, 0], [r, 0.2], [r * 0.75, 0.24], [r * 0.6, 0.42], [r * 0.45, 0.44], [0.001, 0.44]], 28), { p: [x, y, -0.27], r: [-Math.PI / 2, 0, 0] });
      for (let i = 0; i < 4; i++) c.add(mk, tube(r * 0.72, r * 0.4, 0.018, 20, 0.004), { p: [x, y, -0.53 - i * 0.045], r: X90 });
      c.add(wv, woven([[x, y, -0.6], [x, y, -0.95], ...out], r * 0.42, 130, 12)); c.add("gold", tube(r * 0.56, r * 0.4, 0.05, 24, 0.008), { p: [x, y, -0.76], r: X90 });
    };
    plug(0.45, 0.52, 0.11, "ceramicWarm", [[0.7, 0.1, -1.6], [1.0, -1.0, -2.2], [1.2, -1.6, -3.0], [1.1, -1.6, -6], [0.6, -1.6, -16]]);
    plug(0, 0.52, 0.11, "cobaltPaint", [[0.1, 0.1, -1.7], [0.3, -1.1, -2.4], [0.6, -1.6, -3.2], [0.7, -1.6, -6.4], [0.3, -1.6, -16]]);
    plug(-0.34, 0, 0.14, "rubber", [[-0.5, -0.4, -1.5], [-0.8, -1.3, -2.1], [-1.0, -1.58, -2.9], [-0.9, -1.58, -6], [-0.4, -1.58, -16]]);
    plug(0.45, -0.52, 0.08, "ceramicWarm", [[0.5, -0.7, -1.4], [0.7, -1.5, -1.9], [0.4, -1.61, -2.8], [0.1, -1.61, -6], [0, -1.61, -16]]);
    const cg = c.build(M); cg.name = "cables"; L[0].add(cg);
    const paths: { pts: number[][]; w?: number }[] = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) paths.push({ pts: route([-0.66 + i * 0.55 + j * 0.045, 0.2], [-0.55 + (i * 6 + j) * 0.064, -0.2], 0.4), w: 0.012 });
    const t = traces(paths, goldFlow, 0.329); L[0].add(t);
  }

  /* ---- 1. CLEANING CHAMBER ---- */
  let rotor: THREE.Object3D, sieve: THREE.Object3D;
  {
    const k = new Kit(); const D = 0.66;
    for (const z of [-D / 2, D / 2]) {
      k.add("alu", ext((() => { const s = rrShape(S * 0.96, S * 0.96, R * 0.95); s.holes.push(circ(0.94)); return s; })(), 0.09, 0.02, 2, 32), { p: [0, 0, z] });
      k.add("steel", tube(0.97, 0.9, 0.12, 72), { p: [0, 0, z], r: X90 });
      corners.forEach(([x, y]) => { k.screw(x * 0.91, y * 0.91, z + 0.05, 0.05); });
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; k.screw(Math.cos(a) * 1.02, Math.sin(a) * 1.02, z + 0.046, 0.022); }
    }
    k.add("smoked", tube(0.93, 0.9, D - 0.06, 72, 0.004), { r: X90 });
    corners.forEach(([x, y]) => { k.add("steel", cyl(0.045, D, 20), { p: [x * 0.91, y * 0.91, 0], r: X90 }); k.add("gold", cyl(0.075, 0.09, 6, 0.01), { p: [x * 0.91, y * 0.91, D / 2 - 0.1], r: X90 }); k.add("gold", cyl(0.075, 0.09, 6, 0.01), { p: [x * 0.91, y * 0.91, -D / 2 + 0.1], r: X90 }); });
    // stator bearing arms
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; k.at({ r: [0, 0, a] }, () => k.add("aluDark", box(0.72, 0.07, 0.05, 0.015), { p: [0.55, 0, -0.2] })); }
    k.add("aluDark", tube(0.24, 0.12, 0.1, 40), { p: [0, 0, -0.2], r: X90 });
    k.add("glow", new THREE.TorusGeometry(0.885, 0.012, 8, 96), { p: [0, 0, 0.27] }); k.add("glow", new THREE.TorusGeometry(0.885, 0.012, 8, 96), { p: [0, 0, -0.27] });
    add(1, k);
    // rotor
    const r = new Kit(); const N = 17;
    r.add("alu", tube(0.26, 0.11, 0.26, 48, 0.03), { r: X90 }); r.add("cobaltPaint", tube(0.225, 0.13, 0.28, 48, 0.02), { r: X90 });
    const blade = new THREE.PlaneGeometry(0.62, 0.3, 14, 5); const p = blade.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 0.31) / 0.62, v = p.getY(i); const tw = lerp(0.95, 0.42, u); const sweep = u * u * 0.22; p.setXYZ(i, 0.24 + u * 0.62, v * Math.cos(tw) + sweep, v * Math.sin(tw) + Math.sin(v * 9) * 0.012); }
    blade.computeVertexNormals();
    for (let i = 0; i < N; i++) r.add("mesh", blade, { r: [0, 0, (i / N) * Math.PI * 2] });
    r.add("steel", tube(0.875, 0.855, 0.12, 80, 0.004), { r: X90 });
    rotor = r.build(M); L[1].add(rotor);
    // sieve that catches bad values
    const f = new Kit(); for (let i = 1; i < 11; i++) f.add("gold", new THREE.TorusGeometry(0.2 + i * 0.066, 0.0055, 6, 80));
    for (let i = 0; i < 48; i++) f.at({ r: [0, 0, (i / 48) * Math.PI * 2] }, () => f.add("gold", new THREE.BoxGeometry(0.66, 0.007, 0.007), { p: [0.53, 0, 0] }));
    sieve = f.build(M); sieve.position.z = 0.24; L[1].add(sieve);
    // rejected specks held at the rim
    const rn = rng(5), n = 90; const sp = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.018, 0.012), M.glowGold, n); const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const a = rn() * 6.28, q = 0.72 + rn() * 0.13; m.makeRotationZ(rn() * 6); m.setPosition(Math.cos(a) * q, Math.sin(a) * q, 0.18 + rn() * 0.04); sp.setMatrixAt(i, m); }
    L[1].add(sp); spin.push({ o: sp, v: 0.12, ax: "z" });
    lab(1, "POWER QUERY", 0.075, [0, -1.045, 0.385], [0, 0, 0], { align: "center" });
  }

  /* ---- 2. MEMORY CORE: the snowflake model as a real circuit ---- */
  const flake = flowMaterial({ base: 0xc89636, hot: 0x7fa6ff, speed: 0.55, gap: 0.9, power: 4.5 });
  {
    const k = new Kit();
    const frame = rrShape(S * 0.97, S * 0.97, R * 0.96); frame.holes.push(rrPath(new THREE.Path(), 1.98, 1.98, 0.42));
    k.add("ceramic", ext(frame, 0.3, 0.035, 3, 20));
    k.add("pcb", ext((() => { const s = rrShape(2.0, 2.0, 0.42); s.holes.push(circ(0.07)); return s; })(), 0.06, 0.008, 1, 16), { p: [0, 0, 0.02] });
    corners.forEach(([x, y]) => { k.screw(x * 0.91, y * 0.91, 0.15, 0.05); k.screw(x * 0.8, y * 0.8, 0.055, 0.04, "gold"); });
    const z = 0.05; const P: { pts: number[][]; w?: number }[] = [];
    k.add("alu", plate(0.44, 0.44, 0.07, 0.05, 0.015), { p: [0, 0, z + 0.06] }); k.add("chip", plate(0.52, 0.52, 0.03, 0.03), { p: [0, 0, z + 0.015] });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6, c = Math.cos(a), s = Math.sin(a); const x = c * 0.56, y = s * 0.56;
      k.ic(x, y, z, 0.24, 0.17, 5, 0.05);
      for (const o of [-0.03, 0, 0.03]) P.push({ pts: [[c * 0.2 - s * o, s * 0.2 + c * o], [x - s * o, y + c * o]], w: 0.014 });
      for (const d of [-0.36, 0.36]) {
        const ex = Math.cos(a + d) * 0.86, ey = Math.sin(a + d) * 0.86; k.ic(ex, ey, z, 0.15, 0.11, 4, 0.035);
        for (const o of [-0.018, 0.018]) P.push({ pts: route([x - s * o, y + c * o], [ex - s * o, ey + c * o], 0.25), w: 0.012 });
      }
      k.smd(Math.cos(a + 0.52) * 0.42, Math.sin(a + 0.52) * 0.42, z, a); k.smd(Math.cos(a + 0.52) * 0.5, Math.sin(a + 0.52) * 0.5, z, a, 1, "chip");
    }
    for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { k.add("gold", new THREE.BoxGeometry(0.05, 0.12, 0.008), { p: [-0.4 + i * 0.088, s * 0.925, z + 0.003] }); }
    // memory sticks along both sides
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) k.at({ p: [s * (1.045 + j * 0.07), 0, 0.02] }, () => { k.add("cobaltPaint", box(0.03, 1.12, 0.34, 0.006)); for (let i = 0; i < 5; i++) k.add("chip", box(0.05, 0.16, 0.2, 0.006), { p: [0, -0.42 + i * 0.21, 0] }); });
    k.at({ r: [0, Math.PI, 0], p: [0, 0, -0.012] }, () => { const rn = rng(3); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = -0.7 + i * 0.28, y = -0.7 + j * 0.28; if ((i + j) % 3 === 0) k.ic(x, y, 0, 0.17, 0.12, 4, 0.03); else for (let q = 0; q < 3; q++) k.smd(x + (rn() - 0.5) * 0.1, y - 0.06 + q * 0.06, 0, rn() > 0.5 ? 0 : 1.57, 0.9, q ? "sand" : "chip"); } });
    const back: { pts: number[][]; w?: number }[] = []; for (let i = 0; i < 26; i++) back.push({ pts: route([-0.88 + i * 0.07, 0.88], [-0.6 + ((i * 7) % 26) * 0.048, -0.88], 0.3), w: 0.008 });
    const bt = traces(back, goldFlow, 0.001); bt.rotation.y = Math.PI; bt.position.z = -0.012; L[2].add(bt);
    add(2, k); L[2].add(traces(P, flake, z + 0.002));
    const names = ["Centre", "Date", "Doctor", "Service", "Patient", "Source"];
    names.forEach((n, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; lab(2, n, 0.042, [Math.cos(a) * 0.56, Math.sin(a) * 0.56, z + 0.064], [0, 0, 0], { align: "center", color: "#e8eeff" }); });
    lab(2, "Visits", 0.09, [0, 0, z + 0.097], [0, 0, 0], { align: "center", weight: 700 });
    lab(2, "SNOWFLAKE MODEL", 0.06, [0, -1.09, 0.152], [0, 0, 0], { align: "center" });
  }

  /* ---- 3. PROCESSOR ---- */
  {
    const k = new Kit(); const fin = rrShape(S * 0.93, S * 0.93, R * 0.93);
    const pipes = [[0.62, 0.62], [-0.62, 0.62], [-0.62, -0.62], [0.62, -0.62], [0.82, 0], [-0.82, 0]];
    fin.holes.push(circ(0.3)); pipes.forEach(([x, y]) => fin.holes.push(circ(0.062, x, y)));
    const n = tier >= 2 ? 9 : 7; for (let i = 0; i < n; i++) k.add("alu", ext(fin, 0.022, 0.006, 1, 14), { p: [0, 0, -0.26 + (i * 0.4) / (n - 1)] });
    pipes.forEach(([x, y]) => { k.add("copper", cyl(0.06, 0.5, 20), { p: [x, y, -0.05], r: X90 }); });
    k.add("aluDark", tube(0.36, 0.3, 0.06, 48), { p: [0, 0, -0.29], r: X90 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; k.screw(-Math.cos(a) * 0.33, Math.sin(a) * 0.33, -0.33, 0.02); }
    k.at({ r: [0, Math.PI, 0], p: [0, 0, -0.3] }, () => { pipes.forEach(([x, y]) => k.add("copper", new THREE.SphereGeometry(0.06, 18, 9, 0, 6.3, 0, 1.57), { p: [-x, y, 0], r: X90 })); k.add("alu", plate(0.12, 1.5, 0.03, 0.03), { p: [0.5, 0, -0.01] }); k.add("alu", plate(0.12, 1.5, 0.03, 0.03), { p: [-0.5, 0, -0.01] }); for (const y of [-0.66, 0.66]) for (const x of [-0.5, 0.5]) k.screw(x, y, 0.01, 0.035); });
    k.add("copper", plate(1.5, 1.5, 0.05, 0.2), { p: [0, 0, 0.17] });
    k.add("pcb", ext(rrShape(1.72, 1.72, 0.24), 0.045, 0.008, 1, 12), { p: [0, 0, 0.22] });
    k.add("rubber", plate(1.12, 1.12, 0.05, 0.06, 0.01, [rrPath(new THREE.Path(), 0.96, 0.96, 0.05)]), { p: [0, 0, 0.265] });
    k.add("pcb", plate(0.94, 0.94, 0.05, 0.03), { p: [0, 0, 0.265] });
    k.add("steel", plate(0.76, 0.76, 0.03, 0.07, 0.012), { p: [0, 0, 0.3] }); k.add("alu", plate(0.64, 0.64, 0.06, 0.06, 0.022), { p: [0, 0, 0.325] });
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { k.smd(-0.36 + i * 0.09, s * 0.425, 0.29); k.smd(s * 0.425, -0.36 + i * 0.09, 0.29, Math.PI / 2); }
    corners.forEach(([x, y]) => { k.screw(x * 0.74, y * 0.74, 0.245, 0.045, "gold"); k.add("steel", tube(0.07, 0.05, 0.06, 20), { p: [x * 0.74, y * 0.74, 0.25], r: X90 }); });
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { k.add("aluDark", box(0.12, 0.12, 0.09, 0.015), { p: [-0.4 + i * 0.16, s * 0.68, 0.29] }); k.add("copper", new THREE.TorusGeometry(0.032, 0.008, 6, 16), { p: [-0.4 + i * 0.16, s * 0.68, 0.337] }); }
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.can(s * 0.7, -0.3 + i * 0.15, 0.243, 0.045, 0.1);
    add(3, k);
    const P: { pts: number[][]; w?: number }[] = []; for (let i = 0; i < 10; i++) { const u = -0.36 + i * 0.08; for (const s of [-1, 1]) { P.push({ pts: [[u, s * 0.5], [u, s * 0.62]], w: 0.014 }); P.push({ pts: [[s * 0.5, u], [s * 0.66, u]], w: 0.014 }); } }
    L[3].add(traces(P, goldFlow, 0.245));
    lab(3, "DAX", 0.2, [0, 0.03, 0.357], [0, 0, 0], { align: "center", weight: 750 }); lab(3, "KPI PROCESSOR", 0.05, [0, -0.17, 0.357], [0, 0, 0], { align: "center" });
  }

  /* ---- 4. DISPLAY MODULE ---- */
  const faces = { report: reportFace(), };
  const screenTex = tex(faces.report); /* The picture is seen through thick curved glass: it bends towards the rim and splits slightly into colours */
  const screenMat = new THREE.ShaderMaterial({ uniforms: { map: { value: screenTex }, uGain: { value: 1 }, uLens: { value: 1 }, uXray: xray },
    vertexShader: "varying vec2 vUv; varying vec3 vV; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vV=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position; gl_Position=projectionMatrix*viewMatrix*w; }",
    fragmentShader: `uniform sampler2D map; uniform vec4 uXray; uniform float uGain,uLens; varying vec2 vUv; varying vec3 vV; void main(){ if(uXray.w>.02&&distance(gl_FragCoord.xy,uXray.xy)<uXray.z) discard; vec2 q=vUv-.5; float r=length(q)*2.; vec3 v=normalize(vV); vec2 off=(v.xy/max(.35,v.z))*.045*uLens; float bend=uLens*.16*pow(r,5.); vec2 d=q*(1.06-bend)+.5+off*1.5; vec2 ca=q*uLens*.007*r*r*r;
      vec3 c=vec3(texture2D(map,d-ca).r,texture2D(map,d).g,texture2D(map,d+ca).b); c*=1.-uLens*.45*smoothstep(.72,1.02,r); gl_FragColor=vec4(c*uGain,1.);
      #include <colorspace_fragment>
    }` });
  let screen: THREE.Mesh, coverGlass!: THREE.Object3D;
  {
    const k = new Kit(); const fr = rrShape(S * 0.96, S * 0.96, R * 0.95); fr.holes.push(rrPath(new THREE.Path(), 2.02, 2.02, 0.44));
    k.add("alu", ext(fr, 0.16, 0.025, 3, 20)); k.add("ceramicWarm", ext(rrShape(2.06, 2.06, 0.46), 0.05, 0.01, 1, 16), { p: [0, 0, -0.04] });
    corners.forEach(([x, y]) => k.screw(x * 0.93, y * 0.93, 0.08, 0.036));
    // driver board and ribbon cable on the back
    k.at({ r: [0, Math.PI, 0], p: [0, 0, -0.07] }, () => { k.add("pcb", plate(1.3, 0.5, 0.03, 0.04), { p: [0, -0.5, 0.01] }); k.ic(-0.3, -0.5, 0.025, 0.26, 0.2, 7); k.ic(0.15, -0.5, 0.025, 0.2, 0.2, 6, 0.05, 4); k.add("sand", new THREE.BoxGeometry(0.62, 0.05, 0.05), { p: [0, -0.22, 0.03] }); for (let i = 0; i < 14; i++) k.smd(-0.5 + i * 0.075, -0.68, 0.025, Math.PI / 2); });
    L[4].add(k.build(X));
    const g = new THREE.ShapeGeometry(rrShape(1.98, 1.98, 0.42), 16); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.98 + 0.5, uv.getY(i) / 1.98 + 0.5);
    screen = new THREE.Mesh(g, screenMat); screen.position.z = 0.0; L[4].add(screen);
    const gl = new Kit(); gl.add("glass", plate(2.0, 2.0, 0.03, 0.43, 0.008)); const gf = rrShape(2.04, 2.04, 0.45); gf.holes.push(rrPath(new THREE.Path(), 1.97, 1.97, 0.42)); gl.add("alu", ext(gf, 0.035, 0.006, 1, 16)); coverGlass = gl.build(X); coverGlass.position.z = 0.05; L[4].add(coverGlass);
    const bl = new Kit(); bl.add("white", ext(rrShape(1.98, 1.98, 0.42), 0.02, 0.004, 1, 14)); for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) if (Math.hypot(Math.max(0, Math.abs(i - 5) - 3.3), Math.max(0, Math.abs(j - 5) - 3.3)) < 1.6) bl.add("glowWhite", new THREE.CircleGeometry(0.018, 10), { p: [(i - 5) * 0.17, (j - 5) * 0.17, 0.0115] }); const bg = bl.build(X, { cast: false }); bg.position.z = -0.012; L[4].add(bg);
    const sk = new Kit(); const sf = rrShape(2.0, 2.0, 0.43); sf.holes.push(rrPath(new THREE.Path(), 1.96, 1.96, 0.41)); sk.add("aluDark", ext(sf, 0.02, 0.004, 1, 14)); for (let i = 0; i < 20; i++) sk.add("gold", new THREE.BoxGeometry(0.03, 0.05, 0.012), { p: [-0.5 + i * 0.053, -0.995, 0] }); screen.add(sk.build(X));
    see((lab(4, "POWER BI DISPLAY", 0.05, [0, -1.075, 0.082], [0, 0, 0], { align: "center" }) as THREE.Mesh).material as THREE.Material);
  }

  /* ---- 5. SECURITY MODULE: the locking front ring ---- */
  const lockRing = new THREE.Group(), bolts: THREE.Object3D[] = [], iris: THREE.Object3D[] = [];
  const front = new THREE.Group(); L[5].add(front);
  {
    const k = new Kit(); const fr = rrShape(S, S, R); fr.holes.push(circ(1.0));
    k.add("ceramic", ext(fr, 0.26, 0.075, 6, 40));
    k.add("alu", tube(1.0, 0.95, 0.3, 96, 0.02), { r: X90 });
    corners.forEach(([x, y]) => { k.add("alu", cyl(0.105, 0.02, 32, 0.005), { p: [x * 0.945, y * 0.945, 0.128], r: X90 }); k.screw(x * 0.945, y * 0.945, 0.14, 0.062); });
    k.add("smoked", cyl(0.94, 0.03, 80, 0.006), { r: X90, p: [0, 0, 0.0] }); { const d: [number, number][] = []; for (let i = 0; i <= 12; i++) d.push([Math.max(0.0001, 0.94 * Math.cos((i / 12) * Math.PI * 0.5)), 0.17 * Math.sin((i / 12) * Math.PI * 0.5)]); const dome = new THREE.LatheGeometry(d.map((p) => new THREE.Vector2(...p)), 72); k.add("glass", dome, { r: X90, p: [0, 0, 0.02] }); }
    k.add("glow", new THREE.TorusGeometry(0.972, 0.009, 8, 120), { p: [0, 0, 0.152] });
    front.add(k.build(X));
    { // printed scale and a fine groove
      const c = canvas(1024, 1024, (x) => { x.translate(512, 512); x.fillStyle = "#28324a"; for (let i = 0; i < 120; i++) { x.save(); x.rotate((i / 120) * Math.PI * 2); const l = i % 10 === 0 ? 26 : i % 5 === 0 ? 17 : 10; x.fillRect(478 - l, -1.2, l, 2.4); x.restore(); } });
      front.add(place(new THREE.Mesh(new THREE.RingGeometry(0.99, 1.1, 96), see(new THREE.MeshStandardMaterial({ map: tex(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))), [0, 0, 0.1315]));
      const u = (front.children.at(-1) as THREE.Mesh).geometry; const pp = u.attributes.position, uu = u.attributes.uv; for (let i = 0; i < pp.count; i++) uu.setXY(i, pp.getX(i) / 2.34 + 0.5, pp.getY(i) / 2.34 + 0.5);
      const g = new Kit(); const o = rrShape(S - 0.15, S - 0.15, R - 0.075); o.holes.push(rrPath(new THREE.Path(), S - 0.166, S - 0.166, R - 0.083)); g.add("rubber", new THREE.ShapeGeometry(o, 24), { p: [0, 0, 0.1312] }); front.add(g.build(X, { cast: false }));
    }
    // rotating lock ring with knurled edge
    const r = new Kit(); r.add("aluDark", tube(0.945, 0.86, 0.09, 96, 0.018), { r: X90, p: [0, 0, 0.09] }); r.add("steel", tube(0.87, 0.85, 0.12, 96, 0.006), { r: X90, p: [0, 0, 0.09] });
    for (let i = 0; i < 96; i++) if (i % 12 > 2) r.at({ r: [0, 0, (i / 96) * Math.PI * 2] }, () => r.add("aluDark", box(0.034, 0.024, 0.05, 0.007, 1), { p: [0.905, 0, 0.134] }));
    for (let i = 0; i < 8; i++) r.at({ r: [0, 0, ((i + 0.125) / 8) * Math.PI * 2] }, () => { r.add("cobaltPaint", box(0.05, 0.07, 0.02, 0.008), { p: [0.905, 0, 0.138] }); });
    lockRing.add(r.build(X)); front.add(lockRing);
    /* iris shutter: twelve steel leaves that pivot inwards */
    const leaf = new THREE.Shape(); leaf.absarc(-0.91, 0, 0.985, -0.06, 1.95, false); leaf.absarc(-0.91, 0, 0.845, 1.95, -0.06, true); leaf.closePath(); const lg = ext(leaf, 0.006, 0.001, 1, 22);
    for (let i = 0; i < 12; i++) { const h = new THREE.Group(); h.rotation.z = (i / 12) * Math.PI * 2; const m = new THREE.Mesh(lg, X.steel); m.position.set(0.91, 0, 0.035 + i * 0.0008); m.rotation.x = 0.012; m.castShadow = true; h.add(m); front.add(h); iris.push(m); }
    for (let i = 0; i < 8; i++) { const b = new Kit(); b.add("gold", box(0.2, 0.09, 0.07, 0.02), { p: [0, 0, 0] }); b.add("steel", cyl(0.02, 0.24, 14, 0.004), { p: [-0.02, 0, 0.0], r: [0, 0, Math.PI / 2] }); const h = new THREE.Group(); h.rotation.z = ((i + 0.5) / 8) * Math.PI * 2; const bb = b.build(X); bb.position.set(1.02, 0, -0.1); h.add(bb); bolts.push(bb); front.add(h); }
    const lb = (t: string, h: number, p: number[], o = {}) => { const m = label(t, h, o); see(m.material as THREE.Material); front.add(place(m, p)); };
    lb("MQ-1", 0.13, [-0.74, -1.065, 0.133], { weight: 750 }); lb("DATA ENGINE", 0.052, [0.36, -1.055, 0.133]);
    lb("ROW-LEVEL SECURITY", 0.045, [0, 1.075, 0.133], { align: "center" });
    const led = new Kit(); for (let i = 0; i < 3; i++) led.add(i === 2 ? "glowGold" : "glow", cyl(0.017, 0.012, 16, 0.003), { p: [0.98 + (i - 1) * 0.0, 0.42 - i * 0.07, 0.133], r: X90 }); 
    front.add(led.build(X));
  }

  /* ---- shells: two ceramic covers and smoked side windows ---- */
  const top = new THREE.Group(), bottom = new THREE.Group(), sides = [new THREE.Group(), new THREE.Group()]; const shell = new THREE.Group(); shell.add(top, bottom, ...sides); root.add(shell); const slats: THREE.Object3D[] = [], latches: THREE.Object3D[] = []; let lampM!: THREE.MeshStandardMaterial;
  const LEN = 2.84, zc = -0.04;
  {
    const arc = (o = 1.285, i = 1.215) => { // C-profile in XY, extruded along Z
      const r = R + 0.06, y = 0.44; const s = new THREE.Shape();
      s.moveTo(o, y); s.lineTo(o, o - r); s.absarc(o - r, o - r, r, 0, Math.PI / 2, false); s.lineTo(-o + r, o); s.absarc(-o + r, o - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-o, y);
      s.lineTo(-i, y); s.lineTo(-i, o - r); s.absarc(-o + r, o - r, r - (o - i), Math.PI, Math.PI / 2, true); s.lineTo(o - r, i); s.absarc(o - r, o - r, r - (o - i), Math.PI / 2, 0, true); s.lineTo(i, y); s.closePath(); return s;
    };
    const panels = (q: Kit, t: object = {}) => { for (const [z, l] of [[-1.075, 0.69], [0, 1.43], [1.075, 0.69]]) q.add("ceramic", ext(arc(), l, 0.02, 4, 24), { p: [0, 0, zc + z], ...t }); q.add("rubber", ext(arc(1.262, 1.21), LEN - 0.03, 0.002, 1, 24), { p: [0, 0, zc], ...t }); };
    const k = new Kit(); panels(k);
    // recessed fasteners beside every panel gap
    for (const z of [-0.79, 0.79]) for (const x of [-1, 1]) k.at({ p: [x * 1.285, 0.56, zc + z], r: [0, (x * Math.PI) / 2, 0] }, () => { k.add("aluDark", cyl(0.042, 0.006, 24, 0.002), { r: X90 }); k.screw(0, 0, 0.004, 0.026); });
    // aluminium edge trims
    for (const s of [-1, 1]) k.add("alu", box(0.09, 0.05, LEN, 0.015), { p: [s * 1.25, 0.43, zc] });
    // cooling louvres
    k.add("dark", box(0.94, 0.006, 1.06, 0.003, 1), { p: [0, 1.29, 0.278] });
    k.add("alu", ext((() => { const s = rrShape(1.08, 1.2, 0.1); s.holes.push(rrPath(new THREE.Path(), 0.94, 1.06, 0.05)); return s; })(), 0.1, 0.018, 3), { p: [0, 1.33, 0.278], r: [-Math.PI / 2, 0, 0] }); for (const x of [-0.505, 0.505]) for (const z of [-0.26, 0.816]) k.at({ p: [x, 1.381, z], r: [-Math.PI / 2, 0, 0] }, () => k.screw(0, 0, 0, 0.02));
    // handle
    const hp = [[0.58, 1.27, -1.05], [0.58, 1.5, -1.05], [0.5, 1.58, -1.05], [-0.5, 1.58, -1.05], [-0.58, 1.5, -1.05], [-0.58, 1.27, -1.05]]; k.add("alu", cable(hp, 0.05, 80, 16)); k.add("rubber", cyl(0.064, 0.72, 28, 0.01), { p: [0, 1.58, -1.05], r: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 16; i++) k.add("rubber", tube(0.07, 0.05, 0.016, 24, 0.004), { p: [-0.33 + i * 0.044, 1.58, -1.05], r: [0, 0, Math.PI / 2] });
    for (const s of [-1, 1]) k.add("alu", cyl(0.1, 0.03, 32, 0.008), { p: [s * 0.58, 1.295, -1.05] });
    // control row
    k.add("alu", lathe([[0.001, 0.1], [0.1, 0.1], [0.115, 0.085], [0.115, 0.0]], 48), { p: [0.42, 1.28, 1.08] }); k.add("rubber", tube(0.14, 0.112, 0.012, 48, 0.003), { p: [0.42, 1.288, 1.08] }); k.add("cobalt", new THREE.BoxGeometry(0.012, 0.006, 0.06), { p: [0.42, 1.382, 1.12] });
    for (let i = 0; i < 3; i++) k.add(i ? "ceramicWarm" : "cobaltPaint", cyl(0.055, 0.04, 28, 0.012), { p: [0.2 - i * 0.15, 1.295, 1.08] });
    corners.forEach(([x, z]) => k.at({ p: [x * 0.57, 1.286, z * 1.32 + zc], r: [-Math.PI / 2, 0, 0] }, () => { k.screw(0, 0, 0.0, 0.045); }));
    top.add(k.build(X));
    const sl = (g: THREE.Group, t: string, h: number, p: number[], r: number[], sc = 1) => { const m = label(t, h, { weight: 680 }); see(m.material as THREE.Material); g.add(place(m, p, r, sc)); };
    sl(top, "MQ-1 DATA ENGINE", 0.1, [-0.5, 1.291, 1.05], [-Math.PI / 2, 0, 0], 0.62); sl(top, "RAW DATA IN  /  DECISIONS OUT", 0.042, [-0.5, 1.291, 1.13], [-Math.PI / 2, 0, 0], 0.8);
    // motor-driven shutters with the projector under them
    const lamp = new Kit(); lamp.add("glowWhite", box(0.8, 0.01, 0.9, 0.004, 1)); const lg = lamp.build(X); lg.position.set(0, 1.297, 0.278); lampM = X.glowWhite.clone(); see(lampM); lg.traverse((o: any) => { if (o.isMesh) o.material = lampM; }); top.add(lg);
    const slat = new Kit(); slat.add("alu", box(0.92, 0.012, 0.094, 0.005, 1)); slat.add("steel", cyl(0.008, 0.95, 10, 0.002), { r: [0, 0, Math.PI / 2] }); for (let i = 0; i < 12; i++) { const g = i ? slats[0].clone() : slat.build(X); g.position.set(0, 1.346, -0.2 + i * 0.087); top.add(g); slats.push(g); }

    const b = new Kit(); panels(b, { r: [0, 0, Math.PI] });
    for (const s of [-1, 1]) b.add("alu", box(0.09, 0.05, LEN, 0.015), { p: [s * 1.25, -0.43, zc] });
    // cradle and feet
    b.add("cobaltPaint", box(2.3, 0.1, 2.5, 0.04, 3), { p: [0, -1.35, zc] }); b.add("glow", box(2.18, 0.018, 2.4, 0.004, 1), { p: [0, -1.415, zc] }); b.add("alu", box(2.42, 0.12, 2.62, 0.05, 3), { p: [0, -1.48, zc] });
    corners.forEach(([x, z]) => { b.add("rubber", cyl(0.16, 0.1, 32, 0.02), { p: [x * 0.95, -1.58, z * 1.05 + zc] }); b.add("steel", tube(0.175, 0.15, 0.03, 32, 0.006), { p: [x * 0.95, -1.555, z * 1.05 + zc] }); });
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) b.at({ p: [s * 1.286, -0.78, zc - 0.9 + i * 0.09], r: [0, (s * Math.PI) / 2, 0] }, () => b.add("rubber", plate(0.03, 0.4, 0.012, 0.014)));
    bottom.add(b.build(X));
    for (const s of [-1, 1]) { sl(bottom, "GATEWAY  /  AUTO REFRESH", 0.05, [s * 1.289, -0.58, s > 0 ? 0.62 : -0.5], [0, (s * Math.PI) / 2, 0]); }
    /* side instrument bays: heat pipes, cooling fan and data drives behind thick glass */
    sides.forEach((g, i) => { const s = i ? -1 : 1; const w = new Kit(); const G = new THREE.Group(); G.position.set(s * 1.3, 0, zc); G.rotation.y = (s * Math.PI) / 2; g.add(G);
      for (const e of [-1, 1]) { w.add("ceramic", box(0.28, 0.83, 0.085, 0.03, 3), { p: [e * 1.278, 0, -0.06] }); for (const y of [-0.34, 0.34]) w.screw(e * 1.2, y, -0.012, 0.022); }
      const fr = rrShape(2.26, 0.82, 0.14); fr.holes.push(rrPath(new THREE.Path(), 2.08, 0.64, 0.09)); w.add("alu", ext(fr, 0.2, 0.022, 3, 12), { p: [0, 0, 0] }); w.add("dark", plate(2.12, 0.7, 0.02, 0.08, 0.004), { p: [0, 0, -0.085] });
      for (const x of [-1.07, 1.07]) for (const y of [-0.34, 0.34]) w.screw(x, y, 0.1, 0.024);
      // heat pipes run from the fin stack across the bay
      for (let j = 0; j < 4; j++) { const y = 0.245 - j * 0.045; w.add("copper", cable([[-1.0, y, -0.035], [-0.2, y, -0.035], [-0.05, y - (j < 2 ? 0 : 0), -0.035], [0.28, y, -0.035], [0.36, y - 0.05 - (3 - j) * 0.02, -0.035], [0.36, -0.1, -0.035]].map((p, n) => (n > 3 ? [p[0] + (3 - j) * 0.05, p[1], p[2]] : p)), 0.0155, 50, 9)); }
      for (let j = 0; j < 20; j++) w.add("alu", box(0.008, 0.56, 0.11, 0.002, 1), { p: [-1.0 + j * 0.021, 0, -0.018] });
      // fan housing
      w.add("aluDark", ext((() => { const q = rrShape(0.56, 0.56, 0.08); q.holes.push(circ(0.245)); return q; })(), 0.09, 0.01, 2, 28), { p: [-0.26, -0.03, -0.02] }); for (const x of [-1, 1]) for (const y of [-1, 1]) w.screw(-0.26 + x * 0.235, -0.03 + y * 0.235, 0.026, 0.016, "gold");
      for (const q of [0.09, 0.15, 0.21]) w.add("steel", new THREE.TorusGeometry(q, 0.004, 6, 40), { p: [-0.26, -0.03, 0.04] }); for (let j = 0; j < 4; j++) w.at({ p: [-0.26, -0.03, 0.04], r: [0, 0, j * 0.785 + 0.39] }, () => w.add("steel", box(0.49, 0.006, 0.006, 0.002, 1)));
      // drive sleds and board
      w.add("pcb", plate(0.98, 0.5, 0.02, 0.03, 0.004), { p: [0.52, -0.06, -0.066] });
      for (let j = 0; j < 2; j++) w.at({ p: [0.36 + j * 0.44, -0.08, 0] }, () => { w.add("aluDark", plate(0.4, 0.42, 0.035, 0.04, 0.008), { p: [0, 0, -0.045] }); w.add("steel", tube(0.168, 0.158, 0.03, 40, 0.004), { p: [-0.015, 0.02, -0.02], r: X90 }); for (let n = 0; n < 3; n++) w.add(n === 2 ? "glowGold" : "glow", box(0.03, 0.012, 0.01, 0.003, 1), { p: [0.13 - n * 0.045, -0.185, -0.022] }); w.at({ p: [0.16, -0.14, -0.005], r: [0, 0, 2.1] }, () => { w.add("steel", box(0.2, 0.014, 0.008, 0.003, 1), { p: [0.09, 0, 0] }); w.add("gold", cyl(0.02, 0.02, 20, 0.004), { r: X90 }); }); });
      for (let j = 0; j < 5; j++) w.ic(0.12 + j * 0.0 + j * 0.2, 0.24, -0.06, 0.12, 0.05, 3, 0.02);
      w.add("glass", plate(2.1, 0.66, 0.03, 0.09, 0.01), { p: [0, 0, 0.075] }); w.add("smoked", plate(2.1, 0.66, 0.004, 0.09, 0.001), { p: [0, 0, 0.055] }); G.add(w.build(X));
      const fan = new Kit(); fan.add("cobaltPaint", cyl(0.07, 0.05, 32, 0.012), { r: X90 }); fan.add("gold", cyl(0.02, 0.056, 16, 0.004), { r: X90 }); const bl = new THREE.PlaneGeometry(0.17, 0.12, 6, 3), bp = bl.attributes.position; for (let n = 0; n < bp.count; n++) { const u = bp.getX(n) / 0.17 + 0.5, v = bp.getY(n); bp.setXYZ(n, 0.065 + u * 0.172, v * 0.8 + u * u * 0.05, v * 0.42); } bl.computeVertexNormals(); for (let n = 0; n < 9; n++) fan.add("mesh", bl, { r: [0, 0, (n / 9) * 6.283] }); const fg = fan.build(X); fg.position.set(-0.26, -0.03, -0.02); G.add(fg); spin.push({ o: fg, v: 7, ax: "z" });
      for (let j = 0; j < 2; j++) { const d = new Kit(); d.add("steel", tube(0.15, 0.045, 0.008, 48, 0.002), { r: X90 }); d.add("gold", cyl(0.04, 0.014, 6, 0.003), { r: X90 }); for (let n = 0; n < 5; n++) d.add("aluDark", new THREE.CircleGeometry(0.006, 8), { p: [Math.cos(n * 1.2566) * 0.058, Math.sin(n * 1.2566) * 0.058, 0.0045] }); const dg = d.build(X); dg.position.set(0.345 + j * 0.44, -0.06, -0.016); G.add(dg); spin.push({ o: dg, v: j ? -3.2 : 4.1, ax: "z" }); }
      const loom = fibres([0, 1, 2, 3, 4].map((n) => ({ pts: [[1.0, -0.29 + n * 0.014, -0.02], [0.3, -0.29 + n * 0.014, 0.0], [0.02, -0.285 + n * 0.014, 0.02], [-0.3, -0.3 + n * 0.012, 0.035], [-1.0, -0.3 + n * 0.012, 0.03]], r: 0.006, seg: 40 })), see(flowMaterial({ base: 0x3b62d8, hot: 0x8db0ff, speed: 0.9, gap: 0.8, power: 4 })) as THREE.ShaderMaterial, 6); G.add(loom);
      // over-centre latches hold the top cover down
      for (const e of [-1, 1]) { const k2 = new Kit(); k2.add("alu", box(0.1, 0.2, 0.03, 0.01), { p: [0, 0.07, 0.03] }); k2.add("steel", box(0.07, 0.25, 0.022, 0.008), { p: [0, 0.14, 0.05] }); k2.add("cobaltPaint", box(0.08, 0.1, 0.03, 0.012), { p: [0, 0.03, 0.062] }); k2.add("gold", cyl(0.014, 0.12, 14, 0.003), { r: [0, 0, Math.PI / 2], p: [0, 0, 0.03] }); const h = k2.build(X); h.position.set(e * 1.3, 0.27, -0.01); G.add(h); latches.push(h); } });
  }

  /* ---- fibre links between layers: stretch with the exploded view ---- */
  const links: THREE.Object3D[] = [];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group(); const list = []; for (let j = 0; j < 8; j++) { const a = (j / 8) * Math.PI * 2 + 0.26, q = 0.74 + (j % 3) * 0.03, x = Math.cos(a) * q, y = Math.sin(a) * q; const w = 0.05 * Math.sin(j * 2.3); list.push({ pts: [[x, y, 0], [x * (1 + w), y * (1 + w), 0.33], [x * (1 - w), y * (1 - w), 0.66], [x, y, 1]], r: 0.0135, seg: 16 }); }
    g.add(fibres(list, flow, 6)); root.add(g); links.push(g);
  }
  /* alignment rods, visible only when open */
  const rods = new THREE.Group(); { const k = new Kit(); corners.forEach(([x, y]) => k.add("steel", cyl(0.02, 1, 14, 0.002), { p: [x * 1.02, y * 1.02, 0], r: X90 })); rods.add(k.build(M)); root.add(rods); }

  /* ---- the data row ---- */
  const rowTex = rows.map((r, i) => tex(rowFace(r, i))); const row = new THREE.Group();
  const rowMat = new THREE.MeshBasicMaterial({ map: rowTex[0] }); {
    const k = new Kit(); k.add("alu", plate(1.0, 0.2, 0.03, 0.03, 0.01)); k.add("glow", plate(1.03, 0.226, 0.012, 0.036, 0.004), { p: [0, 0, -0.008] }); row.add(k.build(M, { cast: false }));
    for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.163), rowMat); f.position.z = 0.0165 * s; if (s < 0) f.rotation.y = Math.PI; row.add(f); }
    root.add(row);
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShadowMaterial({ opacity: 0.2, color: 0x0a1a4a })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.631; floor.receiveShadow = true; root.add(floor);
  const shadow = place(blob(4.6, 5.2, 0.55), [0, -1.625, zc], [-Math.PI / 2, 0, 0]); root.add(shadow);

  /* ---- technical drawing seen only inside the X-ray lens ---- */
  const draw = new THREE.Group(); {
    const pos: number[] = []; const add = (g: THREE.BufferGeometry, p = [0, 0, 0], rx = 0) => { const e = new THREE.EdgesGeometry(g, 32); if (rx) e.rotateX(rx); e.translate(p[0], p[1], p[2]); pos.push(...(e.attributes.position.array as any)); };
    const th = [0.5, 0.7, 0.32, 0.5, 0.18, 0.28]; th.forEach((d, i) => { const g = new THREE.ExtrudeGeometry(rrShape(S * 0.97, S * 0.97, R * 0.96), { depth: d, bevelEnabled: false, curveSegments: 14 }); add(g, [0, 0, Z0[i] - d / 2]); });
    for (const [q, d, z] of [[0.9, 0.5, Z0[1]], [0.26, 0.28, Z0[1]], [0.95, 0.2, Z0[5]], [0.35, 0.1, Z0[3] - 0.29]]) add(new THREE.CylinderGeometry(q, q, d, 48), [0, 0, z], Math.PI / 2); for (const [x, y] of corners) add(new THREE.CylinderGeometry(0.02, 0.02, 3.5, 6), [x * 1.02, y * 1.02, 0], Math.PI / 2);
    for (let i = 0; i < 40; i++) if (i % 3) pos.push(0, 0, -2.6 + i * 0.13, 0, 0, -2.6 + i * 0.13 + 0.1); // centre line
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); const l = new THREE.LineSegments(g, see(new THREE.LineBasicMaterial({ color: 0xa9c4ff, transparent: true, opacity: 0.5, depthTest: false, depthWrite: false }), true)); l.renderOrder = 6; draw.add(l); root.add(draw);
  }
  /* ---- final projection: light leaves the top shutters and writes the name ---- */
  const proj = new THREE.Group(); root.add(proj); const projU = { uA: { value: 0 }, uTime: flow.uniforms.uTime, map: { value: null as THREE.Texture | null } }; {
    const H = 2.15, y0 = 1.4, W = 2.95; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.42, y0, 0.28, 0.42, y0, 0.28, W, y0 + H, 0.28, -0.42, y0, 0.28, W, y0 + H, 0.28, -W, y0 + H, 0.28], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
    const o = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
    const beam = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...o, uniforms: projU, vertexShader: "varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "uniform float uA,uTime; varying vec2 vU; void main(){ float e=smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x); float ray=.75+.25*sin(vU.x*46.+sin(uTime*.5)*2.); float h=smoothstep(uA*1.25,uA*1.25-.25,vU.y); gl_FragColor=vec4(vec3(.16,.36,1.)*e*ray*h*mix(.9,.12,vU.y)*uA,1.); }" }));
    const text = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 1.84), new THREE.ShaderMaterial({ ...o, uniforms: projU, vertexShader: "varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "uniform float uA; uniform sampler2D map; varying vec2 vU; void main(){ float t=texture2D(map,vU).r; float edge=uA*1.5-.2; float on=smoothstep(edge,edge-.2,1.-vU.y+abs(vU.x-.5)*.35); float front=exp(-pow((1.-vU.y+abs(vU.x-.5)*.35-edge)*9.,2.)); gl_FragColor=vec4(vec3(.82,.9,1.)*t*(on+front*1.6)*1.5,1.); }" })); text.position.set(0, y0 + H - 0.35, 0.3); beam.renderOrder = 4; text.renderOrder = 5; proj.add(beam, text); proj.visible = false;
  }

  /* ---- controls ---- */
  const st = { cam: null as THREE.Camera | null, focus: 0, e: 0, open: 0, boot: 1, rowPos: -1, pick: -1, power: 1, project: 0, yaw: 0 }; const camPos = new THREE.Vector3(); let rowState = 0, face = "report"; const facesT: Record<string, THREE.Texture> = { report: screenTex };
  const lift = L.map(() => 0);
  return {
    root, L, screen, st, row, shell, flow,
    addFace(n: string, lines: string[], sub = "") { facesT[n] = tex(wordFace(lines, 128, sub)); },
    setProjection(lines: string[]) { projU.map.value = tex(canvas(2048, 640, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); try { (c as any).fontStretch = "expanded"; } catch { /* normal width */ } c.fillStyle = "#fff"; c.textAlign = "center"; lines.forEach((l, i) => { let s = i ? 118 : 196; c.font = `${i ? 560 : 680} ${s}px "Archivo Variable", Arial, sans-serif`; while (c.measureText(l).width > w - 80) c.font = `${i ? 560 : 680} ${(s -= 4)}px "Archivo Variable", Arial, sans-serif`; c.fillText(l, w / 2, i ? 470 : 250); }); }), false); },
    setFace(n: string) { if (n !== face && facesT[n]) { face = n; screenMat.uniforms.map.value = facesT[n]; } },
    layerZ: (i: number) => lerp(Z0[i], zExp(i), Math.min(1, st.e)),
    update(t: number, dt: number) {
      const e = Math.min(1, st.e), off = Math.max(0, st.e - 1); const fc = st.focus, foc = off; const zs = L.map((_, i) => lerp(Z0[i], zExp(i), e) + foc * ss(0.15, 0.85, i - fc) * (fc < 0.02 ? 0 : 8));
      L.forEach((g, i) => { lift[i] = damp(lift[i], st.pick === i ? 1 : 0, 6, dt); g.position.set(0, lift[i] * 0.62 * ss(0.3, 0.9, e), zs[i]); g.scale.setScalar(1 + lift[i] * 0.07 * e); });
      const up = ss(0.1, 0.65, e), away = off;
      top.position.y = up * 1.75 + away * 9; bottom.position.y = -up * 1.5 - away * 9; sides[0].position.x = up * 1.5 + away * 8; sides[1].position.x = -sides[0].position.x; shell.visible = off < 0.95; floor.visible = shadow.visible = e < 0.3; (floor.material as THREE.ShadowMaterial).opacity = 0.2 * (1 - ss(0, 0.28, e)); (shadow.material as any).opacity = 0.55 * (1 - ss(0, 0.35, e));
      rods.visible = e > 0.02 && off < 0.9; rods.scale.z = zs[5] - zs[0]; rods.position.z = (zs[5] + zs[0]) / 2;
      links.forEach((g, i) => { const a = zs[i] + [0.34, 0.36, 0.1, 0.25, 0.1][i], b = zs[i + 1] - [0.36, 0.05, 0.28, 0.08, 0.12][i]; g.position.z = a; g.scale.z = Math.max(0.02, b - a); g.visible = (e > 0.25 || (xray.value.w > 0.02 && i < 3)) && !(off > 0.5 && i + 0.5 > fc && fc > 0.02); });
      rotor.rotation.z -= dt * 2.4 * st.power; sieve.rotation.z += dt * 0.25; spin.forEach((s) => (s.o.rotation[s.ax] += s.v * dt * (0.15 + 0.85 * st.power)));
      draw.visible = xray.value.w > 0.02 && e < 0.02;
      // latches flip first, then the covers lift
      const un = ss(0.0, 0.16, e); latches.forEach((l) => (l.rotation.x = un * 2.1)); const lid = ss(0.12, 0.7, e);
      slats.forEach((l, i) => (l.rotation.x = 0.16 + Math.max(st.project * 1.25, 0.3 + 0.16 * Math.sin(t * 0.5 - i * 0.35)) * st.power)); lampM.emissiveIntensity = 0.25 * st.power + st.project * 6; proj.visible = st.project > 0.002; projU.uA.value = st.project;
      // display layers slide apart while it is being inspected
      const sp = fc > 3.2 ? ss(3.55, 4, fc) * (1 - ss(4.15, 4.6, fc)) * ss(1.2, 2, st.e) : 0; screen.position.z = sp * 0.34; coverGlass.position.z = 0.05 + sp * 0.72;
      const ir = ss(4.25, 4.55, fc) * (1 - ss(4.8, 5, fc)) * 0.72 + (fc > 4.9 ? 0.16 + 0.1 * Math.sin(t * 0.6) : 0); iris.forEach((b) => (b.rotation.z = ir));
      // front ring unlocks, bolts pull back, face swings open
      const o = st.open; lockRing.rotation.z = ss(0, 0.45, o) * 0.8 + Math.sin(t * 0.3) * 0.02; bolts.forEach((b) => (b.position.x = 1.02 + ss(0.1, 0.5, o) * 0.07));
      const sw = ss(0.35, 1, o); front.position.set(-1.25 * (1 - Math.cos(sw * 1.95)), 0, 1.25 * Math.sin(sw * 1.95)); front.rotation.y = -sw * 1.95;
      screenMat.uniforms.uGain.value = st.power * (face === "report" ? 1.25 : 1.6); screenMat.uniforms.uLens.value = (1 - ss(0, 0.5, st.open)) * (1 - ss(0, 0.3, e));
      // row travels from outside the ports to the screen
      if (st.boot < 1 && e < 0.01) { const b = st.boot; row.visible = true; if (rowState !== 0) { rowState = 0; rowMat.map = rowTex[0]; } const q = b * b * (3 - 2 * b); row.position.set(lerp(4.2, 0.45, q), lerp(1.3, 0.5, q), lerp(-1.2, -1.75, q)); if (st.cam) row.quaternion.copy(st.cam.quaternion); row.scale.setScalar(lerp(1.5, 0.7, q)); return; }
      const rp = st.rowPos; row.visible = rp > -0.98 && rp < 5.9 && e > 0.3; if (row.visible) {
        const i = Math.floor(rp + 1e-6), f = rp - i; const z = (n: number) => lerp(Z0[clamp(n, 0, 5)], zExp(clamp(n, 0, 5)), e) + (n < 0 ? -2.4 : n === 0 ? -1.15 : 0.95);
        const k = ss(0, 1, f), hold = Math.abs(Math.cos(Math.PI * k)); row.position.set(0, -1.32 * hold * hold, lerp(z(i), z(i + 1), k)); row.scale.setScalar(lerp(0.9, 1.75, hold)); if (st.cam) row.quaternion.copy(st.cam.quaternion);
        // at the input ports, slide the row towards the camera (same size on screen) so no cable covers it
        const near = 0.36 * (1 - ss(0.1, 0.5, rp)); if (near > 0 && st.cam) { row.position.lerp(root.worldToLocal(st.cam.getWorldPosition(camPos)), near); row.scale.multiplyScalar(1 - near); }
        const ns = clamp(Math.round(rp), 0, 5); if (ns !== rowState) { rowState = ns; rowMat.map = rowTex[ns]; }
      }
    },
  };
}
