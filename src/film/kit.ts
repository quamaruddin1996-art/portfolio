/* Modelling kit: every part of the MQ-1 is made in code from these pieces. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from "three-mesh-bvh";

THREE.Mesh.prototype.raycast = acceleratedRaycast;
(THREE.BufferGeometry.prototype as any).computeBoundsTree = computeBoundsTree;
(THREE.BufferGeometry.prototype as any).disposeBoundsTree = disposeBoundsTree;

export const C = {
  ceramic: 0xf0f1f1, ink: 0x0b1220, cobalt: 0x1747ff, sky: 0x7fa6ff, gold: 0xd9a540,
  studio: 0xe9edf2, deep: 0x04103a, alu: 0xc8cdd4,
};

/* ---------- small random with a seed ---------- */
export const rng = (s: number) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

/* ---------- canvas textures ---------- */
export function canvas(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!, w, h);
  return c;
}
export function tex(c: HTMLCanvasElement, color = true, rep?: [number, number]) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
}
export const font = (px: number, weight = 600) => `${weight} ${px}px "Archivo Variable", Archivo, Arial, sans-serif`;
export function wide(c: CanvasRenderingContext2D, v = "expanded") { try { (c as any).fontStretch = v; } catch { /* Safari keeps normal width */ } }

const SZ = 1024;
/** Brushed metal: fine grain in one direction, plus a few longer handling scratches */
const brushed = () => { const r = rng(7); return canvas(SZ, SZ, (c, w, h) => {
  c.fillStyle = "rgb(128,128,128)"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = 88 + r() * 112 | 0; c.fillStyle = `rgba(${v},${v},${v},.3)`; const y = r() * h, l = 90 + r() * 800, x = r() * w; c.fillRect(x, y, l, 1); c.fillRect(x - w, y, l, 1); }
  for (let i = 0; i < 46; i++) { const x = r() * w, y = r() * h, a = (r() - 0.5) * 1.5, l = 30 + r() * 190; c.strokeStyle = `rgba(${r() > 0.5 ? 215 : 50},${r() > 0.5 ? 215 : 60},210,${0.1 + r() * 0.22})`; c.lineWidth = 0.7 + r(); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + (r() - 0.5) * 18, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
}); };
/** Glazed ceramic: tiny pits and soft polish variation */
const glaze = () => { const r = rng(11); return canvas(512, 512, (c, w, h) => {
  c.fillStyle = "rgb(128,128,128)"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h, q = 30 + r() * 110, v = r() > 0.5 ? 165 : 92; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, q); g.addColorStop(0, `rgba(${v},${v},${v},.22)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = g; c.fillRect(x + ox - q, y + oy - q, q * 2, q * 2); } }
  for (let i = 0; i < 2600; i++) { const v = 105 + r() * 50 | 0; c.fillStyle = `rgba(${v},${v},${v},.5)`; c.fillRect(r() * w, r() * h, 1.3, 1.3); }
}); };
/** Woven sleeve for cables: u runs along, v runs around */
const braid = () => canvas(128, 128, (c, w, h) => { c.fillStyle = "#555"; c.fillRect(0, 0, w, h); const n = 4, q = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const up = (x + y) % 2; c.save(); c.translate((x + 0.5) * q, (y + 0.5) * q); c.rotate(up ? 0.78 : -0.78); for (let j = -2; j <= 2; j++) { const v = 205 - Math.abs(j) * 34; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(-q * 0.62, j * q * 0.15 - q * 0.06, q * 1.24, q * 0.12); } c.restore(); } });
/** Layered circuit board: buried tracks, pads and tiny white print, 2 units per tile */
const board = (bump: boolean) => { const r = rng(29); return canvas(SZ, SZ, (c, w, h) => {
  c.fillStyle = bump ? "#808080" : "#c9cfe0"; c.fillRect(0, 0, w, h); const g = 16, N = w / g; c.lineCap = "round"; c.lineJoin = "round";
  for (let i = 0; i < 150; i++) { let x = (r() * N | 0) * g, y = (r() * N | 0) * g, d = (r() * 4 | 0) * 2; const n = 1 + (r() * 4 | 0), P: number[][] = [[x, y]]; for (let j = 0; j < 3; j++) { const l = (2 + r() * 9 | 0) * g, a = (d * Math.PI) / 4; x += Math.round(Math.cos(a)) * l; y += Math.round(Math.sin(a)) * l; P.push([x, y]); d += r() > 0.5 ? 1 : -1; }
    for (let k = 0; k < n; k++) for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { c.strokeStyle = bump ? "#a6a6a6" : "#ffffff"; c.lineWidth = 3.4; c.beginPath(); P.forEach(([px, py], j) => (j ? c.lineTo(px + ox + k * 9, py + oy + k * 9) : c.moveTo(px + ox + k * 9, py + oy + k * 9))); c.stroke(); for (const e of [P[0], P[3]]) { c.fillStyle = bump ? "#bbb" : "#fff3cf"; c.beginPath(); c.arc(e[0] + ox + k * 9, e[1] + oy + k * 9, 5, 0, 7); c.fill(); c.fillStyle = bump ? "#333" : "#5b6788"; c.beginPath(); c.arc(e[0] + ox + k * 9, e[1] + oy + k * 9, 2, 0, 7); c.fill(); } } }
  for (let i = 0; i < 420; i++) { c.fillStyle = bump ? "#555" : "#7f8cb0"; c.beginPath(); c.arc(r() * w, r() * h, 1.6, 0, 7); c.fill(); }
}); };

/* ---------- materials ---------- */
export type MatKey =
  | "ceramic" | "ceramicWarm" | "alu" | "aluDark" | "steel" | "gold" | "copper" | "rubber" | "smoked" | "glass"
  | "pcb" | "chip" | "white" | "cobalt" | "cobaltPaint" | "glow" | "glowWhite" | "glowGold" | "mesh" | "blueMetal" | "leaf" | "water" | "sand" | "pale" | "braidW" | "braidB" | "braidK" | "dark" | "amber";
export type Mats = Record<MatKey, THREE.MeshStandardMaterial>;

export function makeMaterials(): Mats {
  const br = tex(brushed(), false, [0.7, 0.7]), gr = tex(glaze(), false, [0.9, 0.9]), bd = tex(braid(), false, [1, 1]), bm = tex(board(false), true, [0.5, 0.5]), bb = tex(board(true), false, [0.5, 0.5]);
  const S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  return {
    ceramic: S({ color: 0xf1f2f2, roughness: 0.6, roughnessMap: gr, bumpMap: gr, bumpScale: 0.1 }),
    ceramicWarm: S({ color: 0xdfe3e8, roughness: 0.85, roughnessMap: gr }),
    alu: S({ color: 0xcfd4da, metalness: 1, roughness: 0.62, roughnessMap: br, bumpMap: br, bumpScale: 0.35 }),
    aluDark: S({ color: 0x8b96a5, metalness: 1, roughness: 0.75, roughnessMap: br, bumpMap: br, bumpScale: 0.3 }),
    steel: S({ color: 0xaab1bb, metalness: 1, roughness: 0.46, roughnessMap: br }),
    gold: S({ color: 0xe6ad42, metalness: 1, roughness: 0.44, roughnessMap: gr }),
    copper: S({ color: 0xd0835a, metalness: 1, roughness: 0.52, roughnessMap: br }),
    rubber: S({ color: 0x1b2130, roughness: 0.78 }),
    smoked: S({ color: 0x03081a, roughness: 0.05, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }),
    glass: S({ color: 0x000000, roughness: 0.03, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    pcb: S({ color: 0x1136ad, map: bm, roughness: 0.42, metalness: 0.12, bumpMap: bb, bumpScale: 0.5 }),
    chip: S({ color: 0x1c2333, roughness: 0.5, metalness: 0.15 }),
    white: S({ color: 0xffffff, roughness: 0.7 }),
    cobalt: S({ color: 0x1747ff, roughness: 0.35, metalness: 0.2 }),
    cobaltPaint: S({ color: 0x1240e8, roughness: 0.36 }),
    glow: S({ color: 0x0a1c66, emissive: 0x2b5cff, emissiveIntensity: 3.2, roughness: 0.4 }),
    glowWhite: S({ color: 0xffffff, emissive: 0xdfe8ff, emissiveIntensity: 1.6, roughness: 0.4 }),
    glowGold: S({ color: 0x3a2500, emissive: 0xffb33a, emissiveIntensity: 2.2, roughness: 0.4 }),
    mesh: S({ color: 0xbfc6cf, metalness: 1, roughness: 0.4, side: THREE.DoubleSide }),
    blueMetal: S({ color: 0x3560d8, metalness: 1, roughness: 0.42 }),
    leaf: S({ color: 0x3f7d6a, roughness: 0.8 }),
    water: S({ color: 0x1c58ff, roughness: 0.08 }),
    pale: S({ color: 0x8ea9ea, roughness: 0.75 }),
    sand: S({ color: 0xd8cfbf, roughness: 0.85 }),
    braidW: S({ color: 0xe9edf3, roughness: 0.72, bumpMap: bd, bumpScale: 1.6 }), braidB: S({ color: 0x1746f0, roughness: 0.6, bumpMap: bd, bumpScale: 1.6 }), braidK: S({ color: 0x252c3c, roughness: 0.66, bumpMap: bd, bumpScale: 1.6 }),
    dark: S({ color: 0x0b1538, roughness: 0.6, metalness: 0.5 }), amber: S({ color: 0x4a2c00, emissive: 0xff9d2e, emissiveIntensity: 1.5, roughness: 0.5 }),
  };
}

/* ---------- geometry ---------- */
type G = THREE.BufferGeometry;
export const rrPath = <T extends THREE.Path>(p: T, w: number, h: number, r: number, x = 0, y = 0): T => {
  const a = w / 2, b = h / 2; r = Math.min(r, a - 1e-3, b - 1e-3);
  p.moveTo(x - a + r, y - b);
  p.lineTo(x + a - r, y - b); p.absarc(x + a - r, y - b + r, r, -Math.PI / 2, 0, false);
  p.lineTo(x + a, y + b - r); p.absarc(x + a - r, y + b - r, r, 0, Math.PI / 2, false);
  p.lineTo(x - a + r, y + b); p.absarc(x - a + r, y + b - r, r, Math.PI / 2, Math.PI, false);
  p.lineTo(x - a, y - b + r); p.absarc(x - a + r, y - b + r, r, Math.PI, Math.PI * 1.5, false);
  return p;
};
export const rrShape = (w: number, h: number, r: number) => rrPath(new THREE.Shape(), w, h, r);
export const circ = (r: number, x = 0, y = 0) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };

/** Bevelled plate from any shape, centred on z. */
export function ext(shape: THREE.Shape, d: number, bevel = 0.02, seg = 3, curve = 12): G {
  const b = Math.min(bevel, d / 2 - 1e-4);
  const g = new THREE.ExtrudeGeometry(shape, { depth: d - b * 2, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: seg, curveSegments: curve });
  g.translate(0, 0, -(d - b * 2) / 2);
  return g;
}
export const plate = (w: number, h: number, d: number, r = 0.05, bevel = 0.015, holes: THREE.Path[] = [], seg = 2) => {
  const s = rrShape(w, h, r); s.holes.push(...holes); return ext(s, d, bevel, seg, 10);
};
/** Rounded box standing on XZ, w = x, h = y, d = z */
export const box = (w: number, h: number, d: number, r = 0.02, seg = 2) => {
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  return ext(rrShape(w, h, Math.max(r, 0.002)), d, r * 0.9, seg, 4);
};
/** Turned part. pts = [radius, height] pairs, axis = Y */
export const lathe = (pts: [number, number][], seg = 48) => {
  // duplicate points so edges stay crisp
  const v: THREE.Vector2[] = [];
  pts.forEach((p, i) => { v.push(new THREE.Vector2(...p)); if (i && i < pts.length - 1) v.push(new THREE.Vector2(p[0], p[1])); });
  const g = new THREE.LatheGeometry(v, seg);
  const n = g.toNonIndexed(); n.computeVertexNormals();
  // smooth around the axis, crisp along the profile
  const pos = n.attributes.position, nor = n.attributes.normal; const q = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 6) {
    for (let k = 0; k < 6 && i + k < pos.count; k++) {
      const j = i + k; const nx = nor.getX(j), ny = nor.getY(j), nz = nor.getZ(j);
      const rad = Math.hypot(nx, nz), a = Math.atan2(pos.getX(j), pos.getZ(j)); const pr = Math.hypot(pos.getX(j), pos.getZ(j));
      if (pr < 1e-4) continue;
      const s = Math.sign(nx * pos.getX(j) + nz * pos.getZ(j)) || 1;
      q.set(Math.sin(a) * rad * s, ny, Math.cos(a) * rad * s); nor.setXYZ(j, q.x, q.y, q.z);
    }
  }
  return n;
};
export const cyl = (r: number, h: number, seg = 32, ch = 0.012) => {
  ch = Math.min(ch, r * 0.4, h * 0.4);
  return lathe([[0.0001, -h / 2], [r - ch, -h / 2], [r, -h / 2 + ch], [r, h / 2 - ch], [r - ch, h / 2], [0.0001, h / 2]], seg);
};
export const tube = (ro: number, ri: number, h: number, seg = 48, ch = 0.012) =>
  lathe([[ri, -h / 2 + ch], [ri + ch, -h / 2], [ro - ch, -h / 2], [ro, -h / 2 + ch], [ro, h / 2 - ch], [ro - ch, h / 2], [ri + ch, h / 2], [ri, h / 2 - ch], [ri, -h / 2 + ch]], seg);
export const cable = (pts: number[][], r: number, seg = 40, rad = 10, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...(p as [number, number, number]))), closed, "centripetal"), seg, r, rad, closed);

/** Cable with a woven sleeve: the weave keeps its size whatever the length */
export const woven = (pts: number[][], r: number, seg = 60, rad = 12) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...(p as [number, number, number]))), false, "centripetal"); const g = new THREE.TubeGeometry(c, seg, r, rad); const u = g.attributes.uv, n = c.getLength() / (r * 6.28), k = 2; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * n * k, u.getY(i) * k); return g; };

/* ---------- X-ray lens: parts with this patch disappear inside a circle on the screen ---------- */
/** x, y and radius in drawing-buffer pixels, w = strength */
export const xray = { value: new THREE.Vector4(0, 0, 1, 0) };
export function see<T extends THREE.Material>(m: T, inside = false): T {
  m.onBeforeCompile = (s) => { s.uniforms.uXray = xray; s.fragmentShader = s.fragmentShader.replace("void main() {", `uniform vec4 uXray;\nvoid main() { float xd = distance(gl_FragCoord.xy, uXray.xy); ${inside ? "if (uXray.w < .02 || xd > uXray.z) discard;" : "if (uXray.w > .02 && xd < uXray.z) discard;"}`)
    .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + (inside ? "" : "totalEmissiveRadiance += vec3(.05,.2,1.) * 1.6 * uXray.w * smoothstep(uXray.z * 1.05, uXray.z, xd);")); };
  m.customProgramCacheKey = () => "see" + inside; return m;
}
export const seeAll = (M: Mats): Mats => Object.fromEntries(Object.entries(M).map(([k, m]) => [k, see(m.clone())])) as Mats;

/* ---------- builder: many parts, one mesh per material ---------- */
export type TR = { p?: number[]; r?: number[]; s?: number | number[] };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
export const mat4 = (t: TR = {}) => {
  const s = t.s ?? 1; const sv = Array.isArray(s) ? s : [s, s, s];
  return new THREE.Matrix4().compose(new THREE.Vector3(...((t.p ?? [0, 0, 0]) as [number, number, number])), _q.setFromEuler(_e.set(...((t.r ?? [0, 0, 0]) as [number, number, number]))).clone(), new THREE.Vector3(...(sv as [number, number, number])));
};
export class Kit {
  bins = new Map<MatKey, G[]>();
  stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  /** group transform for the calls inside fn */
  at(t: TR, fn: () => void) { this.stack.push(this.stack.at(-1)!.clone().multiply(mat4(t))); fn(); this.stack.pop(); return this; }
  add(m: MatKey, g: G, t: TR = {}) {
    const c = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(c.attributes)) if (!["position", "normal", "uv"].includes(k)) c.deleteAttribute(k);
    c.applyMatrix4(_m.copy(this.stack.at(-1)!).multiply(mat4(t)));
    if (!this.bins.has(m)) this.bins.set(m, []);
    this.bins.get(m)!.push(c);
    return this;
  }
  /** Hex-socket screw facing +Z */
  screw(x: number, y: number, z: number, r = 0.04, mk: MatKey = "steel") {
    this.at({ p: [x, y, z] }, () => {
      this.add(mk, lathe([[r * 0.52, r * 0.1], [r * 0.52, r * 0.62], [r * 0.86, r * 0.62], [r, r * 0.45], [r, -r * 0.2]], 20), { r: [Math.PI / 2, 0, 0] });
      this.add("rubber", new THREE.CylinderGeometry(r * 0.53, r * 0.53, r * 0.1, 6), { r: [Math.PI / 2, 0, 0], p: [0, 0, r * 0.12] });
    });
    return this;
  }
  /** Integrated circuit lying on a +Z facing board */
  ic(x: number, y: number, z: number, w: number, h: number, legs = 6, d = 0.05, sides = 2) {
    this.at({ p: [x, y, z] }, () => {
      this.add("chip", plate(w, h, d, 0.012, 0.01), { p: [0, 0, d / 2 + 0.012] });
      this.add("steel", new THREE.CircleGeometry(Math.min(w, h) * 0.05, 12), { p: [-w / 2 + 0.05, h / 2 - 0.05, d + 0.0135] });
      const leg = new THREE.BoxGeometry(0.03, (h / legs) * 0.42, 0.012);
      for (let i = 0; i < legs; i++) for (const s of [-1, 1]) {
        this.add("gold", leg, { p: [s * (w / 2 + 0.013), (i + 0.5) * (h / legs) - h / 2, 0.012] });
      }
      if (sides === 4) { const l2 = new THREE.BoxGeometry((w / legs) * 0.42, 0.03, 0.012);
        for (let i = 0; i < legs; i++) for (const s of [-1, 1]) this.add("gold", l2, { p: [(i + 0.5) * (w / legs) - w / 2, s * (h / 2 + 0.013), 0.012] }); }
    });
    return this;
  }
  /** SMD capacitor or resistor */
  smd(x: number, y: number, z: number, rot = 0, k = 1, m: MatKey = "sand") {
    this.at({ p: [x, y, z + 0.016 * k], r: [0, 0, rot], s: k }, () => {
      this.add(m, new THREE.BoxGeometry(0.036, 0.034, 0.03));
      this.add("steel", new THREE.BoxGeometry(0.014, 0.036, 0.032), { p: [-0.024, 0, 0] });
      this.add("steel", new THREE.BoxGeometry(0.014, 0.036, 0.032), { p: [0.024, 0, 0] });
    });
    return this;
  }
  /** Can capacitor standing on +Z */
  can(x: number, y: number, z: number, r = 0.05, h = 0.12) {
    this.at({ p: [x, y, z], r: [Math.PI / 2, 0, 0] }, () => {
      this.add("rubber", cyl(r * 1.08, 0.02, 16, 0.003), { p: [0, 0.01, 0] });
      this.add("steel", lathe([[r, 0.02], [r, h * 0.22], [r * 0.9, h * 0.27], [r, h * 0.33], [r, h * 0.95], [r * 0.85, h], [0.001, h]], 20));
    });
    return this;
  }
  build(mats: Mats, o: { cast?: boolean; receive?: boolean } = {}) {
    const g = new THREE.Group();
    for (const [k, list] of this.bins) {
      const geo = mergeGeometries(list, false)!; list.forEach((x) => x.dispose());
      const m = new THREE.Mesh(geo, mats[k]);
      const clear = k === "glass" || k === "smoked";
      m.castShadow = !clear && !k.startsWith("glow") && o.cast !== false; m.receiveShadow = !clear && o.receive !== false;
      if (clear) m.renderOrder = 3;
      m.name = k; g.add(m);
    }
    this.bins.clear();
    return g;
  }
}

/* ---------- engraved or printed labels ---------- */
export function label(text: string, h: number, o: { color?: string; weight?: number; align?: "left" | "center" | "right"; stretch?: string; opacity?: number; glow?: boolean } = {}) {
  const px = 96; const lines = text.split("\n");
  const probe = canvas(8, 8, () => {}).getContext("2d")!; wide(probe, o.stretch); probe.font = font(px, o.weight ?? 600);
  const w = Math.max(...lines.map((l) => probe.measureText(l).width)) + 12, H = px * 1.2 * lines.length;
  const k = Math.min(1, 2048 / w);
  const c = canvas(Math.ceil(w * k), Math.ceil(H * k), (x) => {
    x.scale(k, k); wide(x, o.stretch); x.font = font(px, o.weight ?? 600); x.fillStyle = o.color ?? "#1a2233"; x.textBaseline = "middle";
    x.textAlign = o.align ?? "left"; const ax = o.align === "center" ? w / 2 : o.align === "right" ? w - 6 : 6;
    lines.forEach((l, i) => x.fillText(l, ax, px * 1.2 * (i + 0.53)));
  });
  const lh = h * 1.2 * lines.length, lw = (lh * w) / H;
  const M = o.glow ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new M({ map: tex(c), transparent: true, opacity: o.opacity ?? 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...(o.glow ? {} : { roughness: 0.6 }) } as any));
  if (o.align !== "center") m.geometry.translate(o.align === "right" ? -lw / 2 : lw / 2, 0, 0);
  m.renderOrder = 1; m.userData.w = lw; m.name = "label";
  return m;
}
export const place = <T extends THREE.Object3D>(o: T, p: number[], r: number[] = [0, 0, 0], s = 1) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(r[0], r[1], r[2]); o.scale.setScalar(s); return o; };

/* ---------- circuit traces and fibre: light that travels ---------- */
export const flowUniforms = { uTime: { value: 0 } };
export function flowMaterial(o: { base?: number; hot?: number; speed?: number; gap?: number; power?: number; metal?: boolean; dim?: number } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: flowUniforms.uTime, uBase: { value: new THREE.Color(o.base ?? 0x2a50c8) }, uHot: { value: new THREE.Color(o.hot ?? 0x4f7dff) },
      uSpeed: { value: o.speed ?? 0.9 }, uGap: { value: o.gap ?? 1.6 }, uPower: { value: o.power ?? 3 }, uOn: { value: 1 }, uPick: { value: -1 }, uDim: { value: o.dim ?? 1 }, uAlpha: { value: 1 },
    },
    vertexShader: `attribute vec3 aFlow; varying vec3 vF; varying vec3 vN; varying vec3 vV; varying vec2 vUv;
      void main(){ vF=aFlow; vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uTime,uSpeed,uGap,uPower,uOn,uPick,uDim,uAlpha; uniform vec3 uBase,uHot; varying vec3 vF; varying vec3 vN; varying vec3 vV; varying vec2 vUv;
      void main(){ float d=vF.x-uTime*uSpeed-vF.y*7.31; float p=fract(d/uGap); float pulse=smoothstep(.62,1.,p)*smoothstep(1.,.985,p);
        float on=uOn; if(uPick>=0.) on*= abs(vF.z-uPick)<.5?1.:.0;
        float facing=.45+.55*max(dot(vN,vV),0.);
        vec3 c=uBase*facing*uDim+uHot*(pulse*uPower+.12)*on; gl_FragColor=vec4(c,uAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
const withFlow = (g: G, len: number, seed: number, tag: number) => {
  const uv = g.attributes.uv, a = new Float32Array(uv.count * 3);
  for (let i = 0; i < uv.count; i++) { a[i * 3] = uv.getX(i) * len; a[i * 3 + 1] = seed; a[i * 3 + 2] = tag; }
  g.setAttribute("aFlow", new THREE.BufferAttribute(a, 3)); return g;
};
export function fibres(list: { pts: number[][]; r?: number; tag?: number; seg?: number }[], m: THREE.ShaderMaterial, rad = 7) {
  const gs = list.map((f, i) => { const c = new THREE.CatmullRomCurve3(f.pts.map((p) => new THREE.Vector3(...(p as [number, number, number]))), false, "centripetal");
    return withFlow(new THREE.TubeGeometry(c, f.seg ?? 36, f.r ?? 0.018, rad), c.getLength(), (i * 0.618) % 1, f.tag ?? i).toNonIndexed(); });
  return new THREE.Mesh(mergeGeometries(gs)!, m);
}
/** Flat copper traces on a +Z board. Paths are polylines with 45 degree corners supplied by the caller. */
export function traces(paths: { pts: number[][]; w?: number; tag?: number }[], m: THREE.Material, z = 0.004) {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], fl: number[] = [];
  paths.forEach((t, id) => {
    const w = (t.w ?? 0.02) / 2, P = t.pts; let L = 0; const seed = (id * 0.618) % 1, tag = t.tag ?? id;
    const off = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
      const d1 = i ? [p[0] - a[0], p[1] - a[1]] : [b[0] - p[0], b[1] - p[1]], d2 = i < P.length - 1 ? [b[0] - p[0], b[1] - p[1]] : d1;
      const l1 = Math.hypot(...(d1 as [number, number])) || 1, l2 = Math.hypot(...(d2 as [number, number])) || 1;
      const n1 = [-d1[1] / l1, d1[0] / l1], n2 = [-d2[1] / l2, d2[0] / l2]; let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
      const k = 1 / Math.max(0.4, mx * n1[0] + my * n1[1]); return [mx * w * k, my * w * k];
    });
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1], oa = off[i], ob = off[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const v = [[a[0] - oa[0], a[1] - oa[1], L, 0], [b[0] - ob[0], b[1] - ob[1], L + l, 0], [b[0] + ob[0], b[1] + ob[1], L + l, 1], [a[0] + oa[0], a[1] + oa[1], L, 1]];
      for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(v[k][0], v[k][1], z); nor.push(0, 0, 1); uv.push(v[k][2], v[k][3]); fl.push(v[k][2], seed, tag); }
      L += l;
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("aFlow", new THREE.Float32BufferAttribute(fl, 3));
  return new THREE.Mesh(g, m);
}
/** 45-degree routed path between two points */
export const route = (a: number[], b: number[], lead = 0.5): number[][] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], ax = Math.abs(dx), ay = Math.abs(dy), sx = Math.sign(dx), sy = Math.sign(dy);
  if (ax < 1e-3 || ay < 1e-3 || Math.abs(ax - ay) < 1e-3) return [a, b];
  if (ax > ay) { const s = (ax - ay) * lead; return [a, [a[0] + sx * s, a[1]], [a[0] + sx * (s + ay), b[1]], b]; }
  const s = (ay - ax) * lead; return [a, [a[0], a[1] + sy * s], [b[0], a[1] + sy * (s + ax)], b];
};

/** Soft contact shadow, drawn once */
let blobT: THREE.Texture | null = null;
export const dropBlob = () => { blobT = null; };
export function blob(w: number, d: number, a = 0.5) {
  blobT ??= tex(canvas(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, "rgba(10,22,60,1)"); g.addColorStop(0.45, "rgba(10,22,60,.55)"); g.addColorStop(1, "rgba(10,22,60,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blobT, transparent: true, opacity: a, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = -1; return m;
}

/* ---------- maths ---------- */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a: number, b: number, k: number, dt: number) => lerp(a, b, 1 - Math.exp(-k * dt));
export function free(o: THREE.Object3D) { o.traverse((m: any) => { m.geometry?.dispose?.(); }); }
