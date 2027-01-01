/* Optional sound, off by default. Made live with Web Audio, so there are no sound files. */
let ac: AudioContext | null = null, out: GainNode | null = null;
export const sound = {
  toggle(on: boolean) {
    if (on && !ac) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 220; lp.connect(out); for (const [f, g] of [[55, 0.5], [110.4, 0.22], [164.6, 0.1]]) { const o = ac.createOscillator(), a = ac.createGain(); o.type = "triangle"; o.frequency.value = f; a.gain.value = g; o.connect(a).connect(lp); o.start(); } }
    if (ac && out) { ac.resume(); out.gain.setTargetAtTime(on ? 0.055 : 0, ac.currentTime, 0.5); }
  },
  /** small switch */ tick() { this.hit(2100, 900, 0.03, 0.035); },
  /** heavy part locking in */ clunk() { this.hit(190, 60, 0.16, 0.11); this.hit(1300, 500, 0.02, 0.03); },
  /** motor running up */ rise() { this.hit(90, 330, 1.1, 0.05, "sawtooth"); },
  hit(f0: number, f1: number, d: number, v: number, type: OscillatorType = "triangle") { if (!ac || !out || out.gain.value < 0.01) return; const o = ac.createOscillator(), a = ac.createGain(), l = ac.createBiquadFilter(), t = ac.currentTime; l.type = "lowpass"; l.frequency.value = 2600; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(v, t + 0.006); a.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.05); o.connect(l).connect(a).connect(ac.destination); o.start(t); o.stop(t + d + 0.08); },
  click() { if (!ac || !out || out.gain.value < 0.01) return; const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(300, t + 0.05); a.gain.setValueAtTime(0.05, t); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + 0.1); },
};
