/* A real SQLite database (sql.js) that runs in the browser. Loaded only when the SQL lab is near. */
import wasmUrl from "sql.js/dist/sql-wasm-browser.wasm?url";
import { CENTRES, DOCTORS, SERVICES, VISITS } from "./data";
import type { Question } from "./questions";
import type { SqlScene } from "./store";
let p: Promise<any> | null = null;
export const openDb = () => (p ??= (async () => {
  const init = (await import("sql.js")).default; const SQL = await init({ locateFile: () => wasmUrl }); const db = new SQL.Database();
  db.run(`CREATE TABLE centres(centre_id INTEGER PRIMARY KEY, centre_name TEXT); CREATE TABLE services(service_id INTEGER PRIMARY KEY, service_name TEXT); CREATE TABLE doctors(doctor_id INTEGER PRIMARY KEY, doctor_name TEXT);
  CREATE TABLE visits(visit_id INTEGER PRIMARY KEY, centre_id INT, service_id INT, doctor_id INT, patient_id INT, visit_date TEXT, revenue INT, status TEXT); BEGIN;`);
  const many = (t: string, l: string[]) => l.forEach((n, i) => db.run(`INSERT INTO ${t} VALUES(?,?)`, [i + 1, n])); many("centres", CENTRES); many("services", SERVICES); many("doctors", DOCTORS);
  const st = db.prepare("INSERT INTO visits VALUES(?,?,?,?,?,?,?,?)"); for (const v of VISITS) st.run([v.id, v.centre + 1, v.service + 1, v.doctor + 1, v.patient, `2026-${String(v.month + 1).padStart(2, "0")}-${String(v.day).padStart(2, "0")}`, v.revenue, v.done ? "completed" : "cancelled"]); st.free(); db.run("COMMIT;"); return db;
})().catch((e) => { p = null; throw e; }));
export async function run(q: Question): Promise<{ rows: [string, number][]; scene: SqlScene; ms: number }> {
  const db = await openDb(); const t = performance.now(); const rows = (db.exec(q.sql)[0]?.values ?? []) as [string, number][]; const ms = performance.now() - t;
  const names = rows.map((r) => r[0]); const tr = (db.exec(q.trace)[0]?.values ?? []) as [number, string][]; const step = Math.max(1, Math.floor(tr.length / 160));
  return { rows, ms, scene: { join: true, groups: rows.map(([name, value]) => ({ name, value })), rows: tr.filter((_, i) => i % step === 0).slice(0, 160).map(([k, g]) => ({ keep: !!k && names.includes(g), group: Math.max(0, names.indexOf(g)) })) } };
}
