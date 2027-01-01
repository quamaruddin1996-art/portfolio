/* SAMPLE DATA. Every row is invented by a seeded random generator. No real patient, doctor or hospital data. */
export const CENTRES = ["Centre A", "Centre B", "Centre C", "Centre D"];
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
export const SERVICES = ["Consultation", "Lab test", "Scan", "Procedure"];
export const DOCTORS = ["Doctor 1", "Doctor 2", "Doctor 3", "Doctor 4", "Doctor 5", "Doctor 6"];
export type Visit = { id: number; centre: number; month: number; day: number; service: number; doctor: number; patient: number; revenue: number; done: boolean };
let s = 20260; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = (w: number[]) => { let x = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((x -= w[i]) < 0) return i; return w.length - 1; };
export const VISITS: Visit[] = Array.from({ length: 640 }, (_, i) => {
  const month = pick([8, 8.6, 10, 10.4, 12, 13.4]), centre = pick([10, 7.4, 5 + month * 1.1, 4.4]), service = pick([10, 7, 5, 2.6]);
  return { id: i + 1, centre, month, day: 1 + Math.floor(r() * 28), service, doctor: pick([9, 8, 6, 7, 4, 5]), patient: 1 + Math.floor(r() * 330), revenue: Math.round(([700, 1400, 2600, 9000][service] * (0.75 + r() * 0.6)) / 50) * 50, done: r() > 0.17 };
}).sort((a, b) => a.month - b.month || a.day - b.day).map((v, i) => ({ ...v, id: i + 1 }));
export const DONE = VISITS.filter((v) => v.done);
export type Measure = "revenue" | "patients";
export const value = (rows: Visit[], m: Measure) => (m === "revenue" ? rows.reduce((a, v) => a + v.revenue, 0) : new Set(rows.map((v) => v.patient)).size);
export const inr = (n: number) => (n >= 1e5 ? `₹${(n / 1e5).toFixed(1)} lakh` : `₹${Math.round(n).toLocaleString("en-IN")}`);
export const show = (n: number, m: Measure) => (m === "revenue" ? inr(n) : Math.round(n).toLocaleString("en-IN"));
