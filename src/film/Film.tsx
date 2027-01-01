import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Bloom, DepthOfField, EffectComposer, FXAA, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Director } from "./director";
import { set } from "../store";
import { bindInput } from "./input";

/* Ordinary 1x monitors are drawn slightly larger so fine edges stay clean. */
const maxDpr = (t: number) => (t >= 3 ? Math.min(1.45, Math.max(1.4, devicePixelRatio)) : t === 2 ? Math.min(1.5, Math.max(1.25, devicePixelRatio)) : Math.min(1.5, devicePixelRatio));

function Stage({ tier, onReady }: { tier: number; onReady: (d: Director) => void }) {
  const { gl, scene, camera, size, setDpr } = useThree();
  const dof = useRef<any>(null), said = useRef(0);
  const d = useMemo(() => { const x = new Director(gl, scene, camera as THREE.PerspectiveCamera, tier); (window as any).__film = x; return x; }, []);
  useEffect(() => { d.w = size.width; d.h = size.height; d.dirty = true; }, [size]);
  useEffect(() => bindInput(d), []); useEffect(() => () => { d.dispose(); if ((window as any).__film === d) delete (window as any).__film; }, []);
  useEffect(() => { const ro = new ResizeObserver(() => { d.dirty = true; }); ro.observe(document.getElementById("main")!); return () => ro.disconnect(); }, []);
  useFrame((_, dt) => {
    if (d.dead) return; d.update(dt);
    if (dof.current) { const c = dof.current.cocMaterial; c.worldFocusDistance = d.dist; c.worldFocusRange = d.dist * 0.55; const e = dof.current; e.bokehScale = 0.01 + d.dof * 2.2; if (!e.__gate) { e.__gate = true; const run = e.update.bind(e); e.update = (...a: any[]) => { if (d.dof > 0.02 && !d.noDof) run(...a); }; } e.blendMode.opacity.value = d.dof > 0.02 && !d.noDof ? 1 : 0; }
    if (++said.current === 3) onReady(d);
  }, 0);
  const max = maxDpr(tier);
  return (<>
    <PerformanceMonitor ms={200} iterations={6} step={0.16} bounds={() => [55, 59]} flipflops={6} onChange={({ factor }) => { if (factor < 1 && !d.noDof) { d.noDof = true; return; } setDpr(Math.max(0.8, 0.8 + (max - 0.8) * factor)); }} factor={1} />
    <Environment frames={1} resolution={tier >= 2 ? 512 : 256}>
      <color attach="background" args={["#8f9bb0"]} />
      <Lightformer form="rect" intensity={5} position={[0, 7, 2]} rotation-x={Math.PI / 2} scale={[9, 6, 1]} />
      <Lightformer form="rect" intensity={4.2} position={[-7, 2, 3]} rotation-y={Math.PI / 2} scale={[7, 3.4, 1]} />
      <Lightformer form="rect" intensity={3} position={[7, 1, 2]} rotation-y={-Math.PI / 2} scale={[1.4, 7, 1]} />
      <Lightformer form="rect" intensity={2.4} position={[6, 3, -5]} rotation-y={-Math.PI / 1.5} scale={[2, 6, 1]} color="#cfdcff" />
      <Lightformer form="rect" intensity={2.6} position={[0, 1.6, 8]} rotation-y={Math.PI} scale={[8, 1.1, 1]} />
      <Lightformer form="rect" intensity={0.12} position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[14, 14, 1]} color="#33415f" />
      <Lightformer form="rect" intensity={0.05} position={[3.4, 1.2, 7]} rotation-y={Math.PI} scale={[1.6, 6, 1]} color="#1a2338" />
    </Environment>
    {tier >= 2 && (
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <N8AO halfRes aoRadius={0.35} distanceFalloff={0.5} intensity={2} color="#0a1640" quality="performance" />
        <FXAA />
        {tier >= 3 ? <DepthOfField ref={dof} bokehScale={1.5} resolutionScale={0.25} /> : <></>}
        <Bloom mipmapBlur intensity={0.55} luminanceThreshold={1.05} luminanceSmoothing={0.25} radius={0.62} />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        <Vignette offset={0.32} darkness={0.28} />
      </EffectComposer>
    )}
  </>);
}

export default function Film({ tier, onFail }: { tier: number; onFail: () => void }) {
  const live = useRef(true); useEffect(() => { live.current = true; return () => { live.current = false; }; }, []); // a quality change closes this canvas on purpose: that is not a failure
  return (
    <Canvas shadows={{ type: THREE.PCFShadowMap }} dpr={maxDpr(tier)} camera={{ fov: 26, position: [6, 3, 8] }} gl={{ antialias: tier < 2, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping, stencil: false }}
      style={{ position: "absolute", inset: 0 }} eventSource={undefined} events={undefined}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (live.current) onFail(); })}>
      <Stage tier={tier} onReady={(d) => { set({ film: "on" }); document.documentElement.classList.add("film-on"); setTimeout(() => d.warm(), 1800); }} />
    </Canvas>
  );
}
