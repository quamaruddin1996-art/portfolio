/* The director: turns page scroll into film time, moves one camera, and switches sets on and off. */
import * as THREE from "three";
import { B } from "./bases"; import { dropBlob, clamp, damp, fibres, flowMaterial, flowUniforms, lerp, makeMaterials, Mats, ss, xray } from "./kit"; import { dropHall, makeHall } from "./hall";
import { makeEngine, Engine } from "./engine";
import { get, set } from "../store";
import { content } from "../../content";
import { shots, Shot } from "./shots"; import { sound } from "../ui/sound";

export type Ctx = { M: Mats; tier: number; mobile: () => boolean; scene: THREE.Scene; renderer: THREE.WebGLRenderer };
export type Station = { root: THREE.Object3D; update(t: number, dt: number, a: { p: number; near: number; id: string }): void; pick?(hit: THREE.Intersection): void; hover?(hit: THREE.Intersection | null): boolean; pickables?: THREE.Object3D[] };
type Loader = () => Promise<(c: Ctx) => Station>;
const loaders: Record<string, Loader> = {
  impact: () => import("./stations/impact").then((m) => m.make),
  dash: () => import("./stations/dash").then((m) => m.make),
  sql: () => import("./stations/sql").then((m) => m.make),
  healthcare: () => import("./stations/healthcare").then((m) => m.make),
  bi360: () => import("./stations/bi360").then((m) => m.make),
  hospitality: () => import("./stations/hospitality").then((m) => m.make),
  fmcg: () => import("./stations/fmcg").then((m) => m.make),
  csv: () => import("./stations/intake").then((m) => m.make),
  bench: () => import("./stations/bench").then((m) => m.make),
  dock: () => import("./stations/dock").then((m) => m.make),
  timeline: () => import("./stations/timeline").then((m) => m.make),
  skills: () => import("./stations/skills").then((m) => m.make),
  certs: () => import("./stations/certs").then((m) => m.make),
  signals: () => import("./stations/signals").then((m) => m.make),
};
const v = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
type Pose = { t: THREE.Vector3; d: THREE.Vector3; up: THREE.Vector3; s: number[]; rg: number[]; env: number; e: number; open: number; dof: number; row: number; power: number; spin: number; project: number; mood: number[] };

export class Director {
  engine: Engine; ctx: Ctx; stations: Record<string, Station> = {}; loading = new Set<string>();
  T = 0; Tt = 0; local = 0; time = 0; introT = 0; env = 0; dof = 0; dist = 10; sections: { id: string; el: HTMLElement; a: number; b: number }[] = [];
  mouse = new THREE.Vector2(); mt = new THREE.Vector2(); still = false; userSpin = 0; spinV = 0; turn = 0; turnV = 0; turnS = 0; resetAt = 0; pullS = 1; w = 1; h = 1; sky: THREE.Mesh; key: THREE.DirectionalLight; blue: THREE.PointLight; rim: THREE.DirectionalLight; hemi: THREE.HemisphereLight;
  halls!: ReturnType<typeof makeHall>[]; veil!: THREE.Mesh; lens = { x: 0, y: 0, a: 0, r: 0, tx: 0, ty: 0, hot: 0 }; ray = new THREE.Raycaster(); trunk?: THREE.Object3D; snap = true; dirty = true; cam: THREE.PerspectiveCamera; pose!: Pose; ready = false; frame = 0; /** set when this computer is too slow for depth of field */ noDof = false; private bvh = new WeakSet<THREE.Object3D>();

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, tier: number) {
    this.cam = cam; const M = makeMaterials(); (this.ray as any).firstHitOnly = true;
    this.ctx = { M, tier, scene, renderer, mobile: () => this.w < 820 || this.w / this.h < 0.95 };
    this.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uXray: xray, uH: { value: new THREE.Vector3() }, uE: { value: 0 }, uC: { value: new THREE.Vector2() } },
      vertexShader: "varying vec4 vP; void main(){ vP=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=vP; }",
      fragmentShader: `uniform vec4 uXray; uniform vec3 uH; uniform float uE; uniform vec2 uC; varying vec4 vP; void main(){ vec2 q=vP.xy/vP.w; float r=length((q-uC)*vec2(.72,.9)); float y=q.y*.5+.5;
        vec3 st=mix(vec3(.93,.95,.975),vec3(.70,.755,.835),smoothstep(.15,1.75,r)); st=mix(st,vec3(.80,.84,.9),smoothstep(.42,.0,y)*.35);
        vec3 dp=mix(vec3(.022,.085,.36),vec3(.0035,.012,.06),smoothstep(.0,1.35,r));
        vec3 c=mix(st,dp,uE); float hw=exp(-pow((y-.34)*3.4,2.))*(1.-.35*abs(q.x)); c=c*pow(1.-hw*clamp(uH.r*3.,0.,1.),3.)+uH*hw; float xd=distance(gl_FragCoord.xy,uXray.xy); c=mix(c,vec3(.006,.03,.17)+vec3(.0,.05,.2)*smoothstep(uXray.z,.0,xd),uXray.w*step(xd,uXray.z)); gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        }` }));
    this.sky.renderOrder = -10; this.sky.frustumCulled = false; scene.add(this.sky);
    this.key = new THREE.DirectionalLight(0xffffff, 2.6); this.key.castShadow = true; const sm = tier >= 3 ? 2048 : tier === 2 ? 1536 : 1024; this.key.shadow.mapSize.set(sm, sm); this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.02; this.key.shadow.radius = 5;
    this.rim = new THREE.DirectionalLight(0x5c86ff, 0); this.blue = new THREE.PointLight(0x2f62ff, 0, 14, 1.6); this.hemi = new THREE.HemisphereLight(0xffffff, 0xb8c6e0, 0.35);
    scene.add(this.key, this.key.target, this.rim, this.rim.target, this.blue, this.hemi);
    this.engine = makeEngine(M, tier, content.layers.items.map((l) => l.row));
    this.engine.addFace("name", [content.person.name.split(" ")[0], content.person.name.split(" ").slice(1).join(" ")], content.person.role);
    this.engine.addFace("contact", ["Let's work", "together"]); this.engine.setProjection([content.person.name, content.contact.title]);
    this.halls = []; // built right after the first picture, so the opening is not delayed
    /* A soft veil in the colour of the set hides the instant where the camera passes through a surface */
    this.veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color() } }, vertexShader: "void main(){ gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: "uniform float uA; uniform vec3 uC; void main(){ gl_FragColor=vec4(uC,uA); }" })); this.veil.frustumCulled = false; this.veil.renderOrder = 100; this.veil.visible = false; this.veil.raycast = () => {}; scene.add(this.veil);
    scene.add(this.engine.root);
    /* The trunk line: one fibre bundle joins every set, and the camera flies along it */
    const w = (k: string, y: number, z: number, x = 0) => [B[k][0] + x, B[k][1] + y, B[k][2] + z]; const path = [w("impact", -2.2, -2), [-7, -2.4, -3], [0, -2.2, -4], [2, -9, -3], w("dash", -1.4, -4), [10, -17.6, -3.4], w("sql", -1.4, -3.6), w("csv", -3.6, -3.4), w("bench", -1.6, -4), w("dock", -3.4, -3.4), [42, -27, -5], w("healthcare", -1.6, -4.4), w("bi360", -1.6, -4.6), w("hospitality", -1.6, -4.4), w("fmcg", -1.6, -4.4), [103, -43, -4], w("timeline", -1.6, -2.4), w("skills", -1.6, -3.6), w("certs", -2.2, -2.8), w("signals", -3.4, -3), [18, -40, -6], [4, -12, -6], [0, -2.4, -4]];
    const strands = Array.from({ length: tier >= 2 ? 9 : 6 }, (_, i) => { const a = i * 0.7, r = i ? 0.3 : 0; return { r: i % 3 ? 0.045 : 0.075, seg: 420, pts: path.map((p, j) => [p[0] + Math.cos(a + j * 0.9) * r, p[1] + Math.sin(a + j * 0.9) * r, p[2] + Math.sin(a * 2 + j) * r]) }; });
    this.trunk = fibres(strands, flowMaterial({ base: 0x2f5be0, hot: 0x9dbaff, speed: 9, gap: 7, power: 3 }), 7); this.trunk.frustumCulled = false; ((this.trunk as THREE.Mesh).material as THREE.Material).transparent = true; scene.add(this.trunk);
  }
  onLens?: (l: { x: number; y: number; r: number; a: number }) => void; onFrame?: (d: Director) => void;
  measure() {
    const vh = innerHeight; this.sections = [...document.querySelectorAll<HTMLElement>("[data-shot]")].map((el) => { const r = el.getBoundingClientRect(), top = r.top + scrollY; return { id: el.dataset.shot!, el, a: top, b: Math.max(top, top + r.height - vh) }; });
    this.dirty = false;
  }
  /** scroll position to film time: whole numbers are held shots */
  sample(y: number) {
    const S = this.sections; if (!S.length) return; if (y <= S[0].b) { this.Tt = 0; this.local = clamp((y - S[0].a) / Math.max(1, S[0].b - S[0].a)); return; }
    for (let i = 1; i < S.length; i++) { if (y < S[i].a) { this.Tt = i - 1 + clamp((y - S[i - 1].b) / Math.max(1, S[i].a - S[i - 1].b)); this.local = this.Tt - i + 1 < 0.5 ? 1 : 0; return; } if (y <= S[i].b || i === S.length - 1) { this.Tt = i; this.local = clamp((y - S[i].a) / Math.max(1, S[i].b - S[i].a)); return; } }
  }
  private poseOf(sh: Shot, p: number): Pose {
    const mob = this.ctx.mobile(); const q: Shot = mob && sh.m ? { ...sh, ...sh.m } : sh; const o = q.move ? q.move(p, mob) : {}; const z = { ...q, ...o };
    const reg = mob ? (z.mrg ?? [0.0, 0.09, 1, 0.5]) : z.rg ?? [0, 0, 1, 1];
    return { t: v(z.t), d: v(z.d).normalize(), up: v(z.up ?? [0, 1, 0]), s: z.s, rg: reg, env: z.env ?? 0, e: z.e ?? 0, open: z.open ?? 0, dof: z.dof ?? 0, row: z.row ?? -2, power: z.power ?? 1, spin: z.spin ?? 0, project: z.project ?? 0, mood: z.mood ?? [0, 0, 0, 1, 1, 1, 1] };
  }
  private need(id?: string) { if (!id || this.stations[id] || this.loading.has(id)) return; this.loading.add(id); loaders[id]().then((mk: (c: Ctx) => Station) => { if (this.dead) return; const st = mk(this.ctx); this.stations[id] = st; this.ctx.scene.add(st.root); st.update(this.time, 0.016, { p: 0, near: 1, id }); }).catch((e) => console.warn("Scene not loaded:", id, e)); }
  private hall() { if (this.halls.length) return; this.halls = [makeHall(this.ctx.M, this.ctx.tier), makeHall(this.ctx.M, this.ctx.tier)]; this.halls.forEach((h) => this.ctx.scene.add(h.root)); }
  async warm() { this.hall(); for (const id of Object.keys(loaders)) { if (this.dead) return; if (!(id in this.stations)) { this.need(id); await new Promise((r) => setTimeout(r, 60)); while (!this.dead && !this.stations[id] && this.loading.has(id)) await new Promise((r) => setTimeout(r, 30)); if (this.dead) return; const st = (this.stations as Record<string, any>)[id]; if (st) { const vis = st.root.visible; st.root.visible = true; await this.ctx.renderer.compileAsync(st.root, this.cam, this.ctx.scene).catch(() => {}); if (this.dead) return; st.root.visible = vis; } await new Promise((r) => ("requestIdleCallback" in window ? requestIdleCallback(r, { timeout: 400 }) : setTimeout(r, 120))); } } }

  update(dt: number) {
    if (this.dead) return;
    dt = Math.min(dt, 0.05); this.time += this.still ? 0 : dt; const t = this.time; flowUniforms.uTime.value = t; this.introT += dt;
    if (this.dirty) this.measure(); this.sample(scrollY);
    this.T = this.snap || this.still ? this.Tt : damp(this.T, this.Tt, 9, dt); if (this.still) this.T = Math.round(this.T); this.snap = false;
    const S = this.sections; if (!S.length) return; const i = clamp(Math.floor(this.T + 1e-4), 0, S.length - 1), j = Math.min(i + 1, S.length - 1), f = clamp(this.T - i), k0 = f < 1e-4 ? 0 : f * f * f * (f * (f * 6 - 15) + 10);
    const A = shots[S[i].id], B = shots[S[j].id]; const near = f < 0.5 ? i : j; const cur = S[near].id; if (get().shot !== cur) { set({ shot: cur }); sound.click(); }
    const loc = (n: number) => (n === Math.round(this.Tt) ? this.local : n < this.Tt ? 1 : 0); const pa = loc(i), pb = loc(j);
    let a = this.poseOf(A, pa), b = this.poseOf(B, pb);
    /* "Through" transitions: dive into a surface of scene A, come out of a surface of scene B */
    const via = i !== j && f > 1e-4 && f < 1 - 1e-4 ? B.via : undefined; const half = f < 0.5; let k = k0;
    if (via) { const e = half ? a : b, v2 = half ? via.out : via.in; const q: Pose = { ...e, t: v(v2.t), d: v(v2.d).normalize(), s: v2.s, rg: [0, 0, 1, 1], dof: 0 }; const u = half ? f * 2 : f * 2 - 1; if (half) { b = q; k = u * u * u * (u * (u * 6 - 15) + 10); k = lerp(k, u * u, 0.4); } else { a = q; const w = 1 - u; k = 1 - lerp(w * w * w * (w * (w * 6 - 15) + 10), w * w, 0.4); } }
    { const vm = this.veil.material as THREE.ShaderMaterial, al = via ? Math.exp(-Math.pow((f - 0.5) / 0.07, 2)) : 0; this.veil.visible = al > 0.004; vm.uniforms.uA.value = al; (vm.uniforms.uC.value as THREE.Color).setRGB(0.012, 0.055, 0.27).lerp(new THREE.Color(0.8, 0.85, 0.92), 1 - (half ? a.env : b.env)); }
    [shots[S[Math.max(0, i - 1)].id].st, A.st, B.st, shots[S[Math.min(S.length - 1, j + 1)].id].st].flat().forEach((s) => this.need(s));

    /* camera */
    const cam = this.cam, asp = this.w / this.h, tv = Math.tan((cam.fov * Math.PI) / 360);
    const D = (p: Pose) => Math.max(p.s[0] / (2 * tv * asp * p.rg[2]), p.s[1] / (2 * tv * p.rg[3]));
    const far = via ? 0 : a.t.distanceTo(b.t), hop = far > 9 ? Math.min(0.45, far / 90) : 0.0; const da = D(a), db = D(b); let dist = Math.exp(lerp(Math.log(da), Math.log(db), k)) * (1 + hop * Math.sin(Math.PI * k));
    const tgt = a.t.clone().lerp(b.t, k), dir = a.d.clone().lerp(b.d, k); if (dir.lengthSq() < 0.02) dir.set(0.5, 0.4, 0.8); dir.normalize(); const up = a.up.clone().lerp(b.up, k).normalize();
    this.mt.lerp(this.mouse, 1 - Math.exp(-4 * dt)); const right = new THREE.Vector3().crossVectors(up, dir).normalize(); const u2 = new THREE.Vector3().crossVectors(dir, right); if (!this.still) dir.addScaledVector(right, this.mt.x * 0.07).addScaledVector(u2, -this.mt.y * 0.05).normalize();
    cam.position.copy(tgt).addScaledVector(dir, dist); cam.up.copy(up); cam.lookAt(tgt); this.dist = dist; cam.near = Math.max(0.05, dist * 0.04); cam.far = dist + 170; cam.updateProjectionMatrix();
    const cx = (p: Pose) => (p.rg[0] + p.rg[2] / 2) * 2 - 1, cy = (p: Pose) => 1 - (p.rg[1] + p.rg[3] / 2) * 2; const nx = lerp(cx(a), cx(b), k), ny = lerp(cy(a), cy(b), k); cam.projectionMatrix.elements[8] = -nx; cam.projectionMatrix.elements[9] = -ny; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();

    /* light and set */
    const E = (this.env = via ? (half ? a.env : b.env) : lerp(a.env, b.env, ss(0.2, 0.8, f))); const md = a.mood.map((n, q) => lerp(n, b.mood[q], k)); this.calm = damp(this.calm, Math.abs(this.T - this.Tt) < 0.01 && f < 0.02 ? 1 : 0, this.calm > 0.5 ? 14 : 4, dt); this.dof = lerp(a.dof, b.dof, k) * 0.55 * this.calm; const sm = this.sky.material as THREE.ShaderMaterial; sm.uniforms.uE.value = E; sm.uniforms.uC.value.set(nx, ny + 0.1); this.sky.position.copy(cam.position);
    this.ctx.scene.environmentIntensity = lerp(0.82, 0.42, E); this.key.intensity = lerp(2.0, 1.7, E); this.key.color.setRGB(md[3], lerp(0.985, 0.95, E) * md[4], lerp(0.96, 1, E) * md[5]); sm.uniforms.uH.value.set(md[0], md[1], md[2]); this.hemi.intensity = lerp(0.3, 0.12, E); this.hemi.groundColor.setHex(E > 0.5 ? 0x1b3a9c : 0xb8c6e0); this.rim.intensity = E * 3.4;
    const ext = Math.max(a.s[0], a.s[1], b.s[0] * k, b.s[1] * k) * 0.75; this.key.position.copy(tgt).addScaledVector(right, -0.55 * ext * 1.6).addScaledVector(up, ext * 1.9 * md[6]).addScaledVector(dir, ext * 1.1); this.key.target.position.copy(tgt); const sc = this.key.shadow.camera; if (Math.abs(sc.right - ext) > ext * 0.04) { sc.left = sc.bottom = -ext; sc.right = sc.top = ext; sc.near = 0.1; sc.far = ext * 5; sc.updateProjectionMatrix(); }
    this.rim.position.copy(tgt).addScaledVector(right, ext * 1.4).addScaledVector(up, ext * 0.5).addScaledVector(dir, -ext); this.rim.target.position.copy(tgt);

    /* the MQ-1 */
    const en = this.engine, st = en.st; st.e = lerp(a.e, b.e, k); st.open = lerp(a.open, b.open, k); st.rowPos = lerp(a.row, b.row, k); st.focus = Math.max(0, st.rowPos); st.cam = cam; if (this.introT < 1.7 && (this.Tt > 0.02 || scrollY > 8)) this.introT = 1.7; st.boot = this.still ? 1 : clamp(this.introT / 1.0); const boot = this.still ? 1 : ss(0.75, 1.6, this.introT); st.power = lerp(a.power, b.power, k) * boot; st.project = lerp(a.project, b.project, k);
    en.setFace(cur === "contact" ? "contact" : cur === "brief" ? "name" : "report");
    this.spinV *= Math.exp(-2.5 * dt); this.userSpin = damp(this.userSpin + this.spinV * dt, 0, near === 0 ? 0.25 : 5, dt); const idle = this.still ? 0 : Math.sin(t * 0.32) * 0.3; const sp = lerp(a.spin, b.spin, k); if (get().spinReset !== this.resetAt) { this.resetAt = get().spinReset; this.turn = 0; } const turning = cur === "explode" ? 1 - Math.min(1, Math.abs(this.T - near) * 3) : 0; this.turnV *= Math.exp(-4 * dt); this.turn += this.turnV * dt; this.turnS = damp(this.turnS, this.turn * turning, 9, dt); if (!turning) this.turn = damp(this.turn, 0, 6, dt); en.root.rotation.y = sp * (idle + this.userSpin) + this.turnS; st.pick = cur === "explode" ? get().layer : -1; if (cur === "explode" && f < 0.5) { this.pullS = damp(this.pullS, get().pull, 7, dt); st.e = lerp(a.e * this.pullS, b.e, k); } else this.pullS = get().pull; en.root.position.y = this.still ? 0 : Math.sin(t * 0.7) * 0.0;
    if (E < 0.05 && en.root.visible) this.blue.position.set(0, 0, -0.5); else this.blue.position.copy(tgt).addScaledVector(up, -ext * 1.3).addScaledVector(dir, ext * 0.2); this.blue.intensity = lerp((1.6 + 14 * Math.exp(-Math.pow((this.introT - 1.0) * 5, 2))) * (this.still ? 0.1 : boot || 0.02), 5 * Math.max(1, ext * ext * 0.12), E); this.blue.distance = lerp(1.6, Math.max(4, ext * 3), E);
    en.root.visible = via ? !!(half ? A : B).engine : !!(A.engine || B.engine); if (en.root.visible) en.update(t, dt);
    const on = new Set((via ? [(half ? A : B).st] : [k0 < 0.997 ? A.st : undefined, k0 > 0.003 ? B.st : undefined]).flat().filter(Boolean) as string[]);
    for (const id in this.stations) { const s = this.stations[id]; const vis = on.has(id); s.root.visible = vis; if (vis) { const ia = [A.st].flat().includes(id), ib = [B.st].flat().includes(id); const nr = ia && ib ? 1 : ia ? 1 - k0 : k0; s.update(t, dt, { p: ia && !(ib && f > 0.5) ? pa : pb, near: nr, id: ia && f < 0.5 ? S[i].id : ib ? S[j].id : S[i].id }); } }
    /* inner wall behind the dark scenes, always square to the camera */
    [[a, A, 1 - ss(0.55, 0.95, k)], [b, B, ss(0.25, 0.9, k)]].forEach(([p, sh, n]: any, q) => { if (E > 0.01) this.hall(); const h = this.halls[q]; if (!h) return; if (via && (half ? q === 1 : q === 0)) n = 0; else if (via) n = 1; if (i === j && q === 1) n = 0; const same = A.engine && B.engine && a.env > 0.5 && b.env > 0.5; if (same && !via) n = q ? 0 : 1; h.fade(p.env > 0.5 && !sh.bare ? n * 0.6 * ss(0.3, 0.75, E) : 0); if (!h.root.visible) return; const ps = same && !via ? { t: tgt, d: dir, D: Math.sqrt(da * db) } : { t: p.t, d: p.d, D: D(p) }; const az = Math.atan2(ps.d.x, ps.d.z), sc2 = ps.D / 11; h.root.position.copy(ps.t).add(new THREE.Vector3(-Math.sin(az) * 7 * sc2, 0.2 * sc2, -Math.cos(az) * 7 * sc2)); h.root.position.add(new THREE.Vector3(Math.cos(az), 0, -Math.sin(az)).multiplyScalar((sh.hx ?? 0) * sc2)); h.root.rotation.y = az; h.root.scale.setScalar(sc2); if (!this.still) h.spin(dt); });
    /* X-ray lens follows the pointer, or sweeps by itself when switched on from the keyboard */
    { const L = this.lens, on = cur === "hero" && f < 0.3 && this.introT > 1.9 && get().xray; L.a = damp(L.a, on ? 1 : 0, 8, dt); const auto = performance.now() - L.hot > 2600; if (auto) { const c = new THREE.Vector3(0, 0, 0).project(cam); const w2 = this.still ? 0 : 1; L.tx = (c.x * 0.5 + 0.5) * this.w + Math.sin(t * 0.7) * this.h * 0.2 * w2; L.ty = (0.5 - c.y * 0.5) * this.h + Math.sin(t * 1.1) * this.h * 0.09 * w2; } L.x = damp(L.x, L.tx, auto ? 4 : 14, dt); L.y = damp(L.y, L.ty, auto ? 4 : 14, dt); L.r = Math.min(this.w * 0.3, this.h * 0.2) * L.a; const pr = this.ctx.renderer.getPixelRatio(); xray.value.set(L.x * pr, (this.h - L.y) * pr, Math.max(1, L.r * pr), L.a); this.onLens?.(L); }
    if (this.trunk) { const al = far > 9 ? ss(0.004, 0.07, k) * (1 - ss(0.93, 0.996, k)) : 0; this.trunk.visible = al > 0.002; ((this.trunk as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uAlpha.value = al; }
    this.ctx.renderer.shadowMap.autoUpdate = false; if (this.frame++ % 2 === 0) this.ctx.renderer.shadowMap.needsUpdate = true;
    this.onFrame?.(this); this.ready = true;
  }
  dead = false; /** 1 while a scene is held: soft focus is only drawn then */ calm = 0;
  /** Frees every shape, texture and material when the quality changes or the page closes */
  dispose() { this.dead = true; this.ctx.scene.traverse((o: any) => { o.geometry?.disposeBoundsTree?.(); o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { for (const k in m) if (m[k]?.isTexture) { m[k].dispose(); const c = m[k].image; if (c instanceof HTMLCanvasElement) c.width = c.height = 0; } m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); this.ctx.scene.clear(); dropHall(); dropBlob(); for (const k of Object.keys(this)) if (k !== "dead") delete (this as any)[k]; }
  /** Builds the fast click index the first time a set is pointed at */
  private index(list: THREE.Object3D[]) { for (const r of list) { if (this.bvh.has(r)) continue; this.bvh.add(r); r.traverse((o: any) => { if (o.isMesh && !o.isInstancedMesh && !o.geometry.boundsTree) o.geometry.computeBoundsTree({ indirect: true }); }); } return list; }
  /** which layer lies under the X-ray lens */
  layerAt(x: number, y: number) { this.ray.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.cam); const P = this.ray.ray; let best = -1, bd = 1e9; for (let i = 0; i < 6; i++) { const c = new THREE.Vector3(0, 0, this.engine.layerZ(i)); this.engine.root.localToWorld(c); const d = P.distanceToPoint(c); if (d < bd) { bd = d; best = i; } } return bd < 1.9 ? best : -1; }
  hit(x: number, y: number) {
    this.ray.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.cam); const st = [shots[get().shot]?.st].flat().filter(Boolean).map((s) => this.stations[s as string]).find((s) => s?.pickables); 
    if (st) { const h = this.ray.intersectObjects(this.index(st.pickables!), true)[0]; return { st, h }; }
    if (shots[get().shot]?.layers) { const h = this.ray.intersectObjects(this.index(this.engine.L), true)[0]; if (h) { let o: THREE.Object3D | null = h.object; while (o && !this.engine.L.includes(o as any)) o = o.parent; return { layer: this.engine.L.indexOf(o as any) }; } }
    return {};
  }
}
