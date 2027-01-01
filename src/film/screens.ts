/* Pictures shown on the machine's own screens. All chart values are samples. */
import { canvas, font, wide, rng } from "./kit"; import { BI } from "../worlds";
type X = CanvasRenderingContext2D;
export const rr = (c: X, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const bg = (c: X, w: number, h: number) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#071a5e"); g.addColorStop(1, "#030b2c"); c.fillStyle = g; c.fillRect(0, 0, w, h); };
export function line(c: X, x: number, y: number, w: number, h: number, v: number[], col: string, fill = true, lw = 6) {
  const px = (i: number) => x + (w * i) / (v.length - 1), py = (k: number) => y + h - k * h;
  c.beginPath(); v.forEach((k, i) => { if (!i) c.moveTo(px(0), py(k)); else { const m = (px(i - 1) + px(i)) / 2; c.bezierCurveTo(m, py(v[i - 1]), m, py(k), px(i), py(k)); } });
  c.strokeStyle = col; c.lineWidth = lw; c.lineCap = "round"; c.stroke();
  if (fill) { c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, col + "88"); g.addColorStop(1, col + "00"); c.fillStyle = g; c.fill(); }
}
export function bars(c: X, x: number, y: number, w: number, h: number, v: number[], cols: string[] | string, gap = 0.3) {
  const b = w / v.length; v.forEach((k, i) => { c.fillStyle = typeof cols === "string" ? cols : cols[i % cols.length]; rr(c, x + b * i + (b * gap) / 2, y + h - k * h, b * (1 - gap), k * h, 6); c.fill(); });
}
export function ring(c: X, x: number, y: number, r: number, v: number[], cols: string[], lw = 34) {
  let a = -Math.PI / 2; const t = v.reduce((p, q) => p + q, 0);
  v.forEach((k, i) => { const b = a + (k / t) * Math.PI * 2; c.beginPath(); c.arc(x, y, r, a + 0.03, b - 0.03); c.strokeStyle = cols[i % cols.length]; c.lineWidth = lw; c.stroke(); a = b; });
}
const txt = (c: X, s: string, x: number, y: number, px: number, col = "#fff", w = 600, al: CanvasTextAlign = "left") => { c.font = font(px, w); c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y); };

/** Round report seen through the front lens */
export const reportFace = () => canvas(1024, 1024, (c, w, h) => {
  bg(c, w, h); wide(c);
  txt(c, "Centre performance", 512, 212, 46, "#fff", 650, "center");
  txt(c, "Sample data", 512, 258, 28, "#9db8ff", 500, "center");
  c.strokeStyle = "rgba(150,180,255,.18)"; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(150, 330 + i * 66); c.lineTo(874, 330 + i * 66); c.stroke(); }
  bars(c, 160, 330, 704, 264, [0.42, 0.55, 0.48, 0.66, 0.61, 0.78, 0.72, 0.9], ["#2f62ff", "#2f62ff", "#2f62ff", "#2f62ff", "#2f62ff", "#2f62ff", "#2f62ff", "#ffc34d"], 0.38);
  line(c, 200, 330, 620, 230, [0.3, 0.42, 0.4, 0.55, 0.6, 0.7, 0.76, 0.93], "#cfe0ff", false, 7);
  ring(c, 330, 740, 74, [5, 3, 2], ["#ffffff", "#5b86ff", "#ffc34d"], 26);
  bars(c, 500, 660, 330, 150, [0.9, 0.7, 0.55, 0.4], ["#7fa6ff"], 0.3);
});
export const wordFace = (lines: string[], px = 120, sub = "") => canvas(1024, 1024, (c, w, h) => {
  bg(c, w, h); wide(c); let s = px; c.font = font(s, 700);
  while (Math.max(...lines.map((l) => c.measureText(l).width)) > 760) c.font = font((s -= 4), 700);
  const y0 = 512 - ((lines.length - 1) * s * 1.05) / 2 + s * 0.34 - (sub ? 30 : 0);
  lines.forEach((l, i) => txt(c, l, 512, y0 + i * s * 1.05, s, "#fff", 700, "center"));
  if (sub) txt(c, sub, 512, y0 + lines.length * s * 1.05 + 14, 40, "#a9c1ff", 500, "center");
});
/** Five report screens for the command room */
export const wall = (kind: string) => canvas(1024, 640, (c, w, h) => {
  bg(c, w, h); wide(c); txt(c, kind, 48, 88, 50, "#fff", 650); txt(c, "Sample data", w - 48, 84, 26, "#9db8ff", 500, "right");
  const r = rng(kind.length * 97 + kind.charCodeAt(0)); const v = (n: number, a = 0.25, b = 0.95) => Array.from({ length: n }, (_, i) => a + (b - a) * (0.55 * (i / n) + 0.45 * r()));
  const B = "#4a78ff", W = "#dfe8ff", Y = "#ffc34d";
  if (kind === "Finance") { line(c, 48, 170, 928, 250, v(9), Y); bars(c, 48, 460, 928, 130, v(18), B, 0.35); }
  else if (kind === "Sales") { bars(c, 48, 150, 560, 440, v(8), [B, B, B, B, B, B, B, Y]); ring(c, 800, 330, 118, [5, 3, 2, 1.4], [W, B, Y, "#24409e"], 52); }
  else if (kind === "Marketing") { [1, 0.76, 0.52, 0.3].forEach((k, i) => { c.fillStyle = [W, "#9db8ff", B, Y][i]; rr(c, 300 - k * 240, 160 + i * 112, k * 480, 88, 10); c.fill(); }); line(c, 600, 200, 376, 340, v(7), W); }
  else if (kind === "Supply chain") { for (let y = 0; y < 6; y++) for (let x = 0; x < 11; x++) { const k = r(); c.fillStyle = k > 0.86 ? Y : `rgba(90,134,255,${0.18 + k * 0.8})`; rr(c, 48 + x * 85, 150 + y * 74, 76, 65, 8); c.fill(); } }
  else { ring(c, 190, 300, 104, [6, 4], [Y, "#1d3896"], 40); ring(c, 512, 300, 104, [7, 3], [W, "#1d3896"], 40); ring(c, 834, 300, 104, [5, 5], [B, "#1d3896"], 40); line(c, 48, 460, 928, 130, v(12), W); }
});
/** One row of data printed on its carrier. state: 0 raw .. 5 secured */
export const rowFace = (cells: string[], state: number) => canvas(1024, 176, (c, w, h) => {
  const raw = state === 0; c.fillStyle = raw ? "#cfd5df" : "#e9eef8"; c.fillRect(0, 0, w, h); wide(c, "normal");
  const cw = w / cells.length;
  cells.forEach((t, i) => {
    const hot = i === cells.length - 1; if (hot) { c.fillStyle = raw ? "#c9cfda" : ["", "#1747ff", "#1747ff", "#c98a12", "#1747ff", "#0b7a55"][state]; c.fillRect(cw * i, 0, cw, h); }
    let s = 58; c.font = font(s, 720); while (c.measureText(t).width > cw - 30) c.font = font((s -= 2), 720);
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = hot && !raw ? "#fff" : raw && (i === 1 || i === 2 || hot) ? "#5b6472" : "#0b1220";
    c.fillText(t, cw * (i + 0.5), h / 2 + 4); c.strokeStyle = c.fillStyle; c.lineWidth = 3; c.strokeText(t, cw * (i + 0.5), h / 2 + 4);
    if (raw && hot) { c.fillStyle = "#5b6472"; c.fillRect(cw * i + 56, h / 2, cw - 112, 5); }
    if (i) { c.fillStyle = "rgba(11,18,32,.16)"; c.fillRect(cw * i - 1.5, 26, 3, h - 52); }
  });
});
/** One report view for one quarter: the same numbers the page reads out. Sample values. */
export const biWall = (k: number, p: number) => canvas(1024, 640, (c, w, h) => { const d = BI[k]; bg(c, w, h); wide(c); txt(c, d.name, 48, 88, 50, "#fff", 650); txt(c, `Sample, Q${p + 1}`, w - 48, 84, 28, "#9db8ff", 540, "right"); txt(c, d.f(d.v[p]), 48, 238, 118, "#ffc34d", 700); txt(c, d.what, 52, 294, 34, "#dfe8ff", 540);
  const mx = Math.max(...d.v) * 1.08, v = d.v.map((n) => n / mx); const B = "#4a78ff", W = "#dfe8ff", Y = "#ffc34d", hi = d.v.map((_, i) => (i === p ? Y : B)); const r = rng(k * 31 + 5);
  if (k === 0) { line(c, 48, 350, 928, 200, v, W); v.forEach((n, i) => { c.fillStyle = i === p ? Y : B; c.beginPath(); c.arc(48 + (928 * i) / 3, 550 - n * 200, i === p ? 18 : 10, 0, 7); c.fill(); }); }
  else if (k === 1) bars(c, 48, 330, 928, 230, v, hi, 0.34); else if (k === 2) { ring(c, 760, 300, 150, [Math.min(d.v[p], 100), Math.max(0.01, 100 - d.v[p])], [Y, "#1d3896"], 54); bars(c, 48, 380, 480, 180, v, hi, 0.34); }
  else if (k === 3) [1, 0.66, 0.4, (d.v[p] / 100) * 1.4].forEach((n, i) => { c.fillStyle = [W, "#9db8ff", B, Y][i]; rr(c, 700 - n * 260, 150 + i * 106, n * 520, 84, 10); c.fill(); }); else for (let y = 0; y < 4; y++) for (let x = 0; x < 11; x++) { const ok = r() * 100 < d.v[p]; c.fillStyle = ok ? `rgba(90,134,255,${0.45 + r() * 0.5})` : Y; rr(c, 48 + x * 85, 340 + y * 62, 76, 53, 8); c.fill(); }
  if (k < 3) ["Q1", "Q2", "Q3", "Q4"].forEach((q, i) => txt(c, q, k === 2 ? 108 + i * 120 : k === 1 ? 164 + i * 232 : 48 + i * 309, 612, 28, i === p && k < 3 ? Y : "#9db8ff", 600, k === 0 ? (i === 0 ? "left" : i === 3 ? "right" : "center") : "center")); });
