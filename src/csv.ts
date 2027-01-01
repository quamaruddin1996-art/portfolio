/* "Run your own data": everything happens in this browser tab. Nothing is uploaded, saved or executed. */
export type Kind = "number" | "date" | "text" | "id";
export type Col = { name: string; kind: Kind; blanks: number; bad: number; distinct: number };
export type Clean = { file: string; cols: Col[]; rows: (string | number | null)[][]; read: number; dup: number; fixed: number; blanks: number; bad: number; note: string[]; sample: string[] };
export type Chart = { dim: number; mea: number; kind: "column" | "bar"; title: string; items: { name: string; value: number }[]; more: number };
export const LIMIT = { bytes: 1024 * 1024, rows: 5000, cols: 30 };
export class CsvError extends Error {}
const EMPTY = /^(|-|--|n\/?a|null|none|nil|nan|undefined|\?)$/i;
const tidy = (s: string) => s.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\ufeff]/g, "").replace(/\s+/g, " ").trim();
export function toNumber(s: string): number | null {
  let t = s.replace(/^(rs\.?|inr|usd|eur|gbp|₹|\$|€|£)\s*/i, "").replace(/\s*(rs\.?|inr|usd|eur|gbp|₹|€|%)$/i, "").trim(); let neg = false; if (/^\(.*\)$/.test(t)) { neg = true; t = t.slice(1, -1); }
  t = t.replace(/^(-?)(?:₹|\$|€|£)\s*/, "$1"); if (!/^[-+]?(\d{1,3}(,\d{2,3})+|\d+)?(\.\d+)?$/.test(t) || !/\d/.test(t)) return null; const n = Number(t.replace(/,/g, "")); return Number.isFinite(n) ? (neg ? -n : n) : null;
}
const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const iso = (y: number, m: number, d: number) => { if (y < 100) y += y < 70 ? 2000 : 1900; const t = new Date(Date.UTC(y, m - 1, d)); return y >= 1900 && y <= 2200 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null; };
/** order: which part of 03/04/2026 is the day */
export function toDate(s: string, order: "dmy" | "mdy" = "dmy"): string | null {
  const t = s.replace(/[T ]\d{1,2}:\d{2}.*$/, ""); let m = t.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/); if (m) return iso(+m[1], +m[2], +m[3]);
  m = t.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})$/); if (m) return order === "dmy" ? iso(+m[3], +m[2], +m[1]) ?? iso(+m[3], +m[1], +m[2]) : iso(+m[3], +m[1], +m[2]) ?? iso(+m[3], +m[2], +m[1]);
  m = t.match(/^(\d{1,2})[ -]([a-z]{3})[a-z]*[ ,-]+(\d{2}|\d{4})$/i); if (m && MON.includes(m[2].toLowerCase())) return iso(+m[3], MON.indexOf(m[2].toLowerCase()) + 1, +m[1]);
  m = t.match(/^([a-z]{3})[a-z]* (\d{1,2}),? (\d{4})$/i); if (m && MON.includes(m[1].toLowerCase())) return iso(+m[3], MON.indexOf(m[1].toLowerCase()) + 1, +m[2]); return null;
}
export function checkFile(name: string, size: number) { if (!/\.(csv|txt|tsv)$/i.test(name)) throw new CsvError("This is not a CSV file. In Excel, choose File, Save As, CSV."); if (!size) throw new CsvError("This file is empty. Choose a file with a header row and some data."); if (size > LIMIT.bytes) throw new CsvError(`This file is ${(size / 1048576).toFixed(1)} MB. The limit is 1 MB, so try a smaller extract.`); }
export function clean(table: string[][], file = "your file"): Clean {
  const all = table.map((r) => r.map((c) => tidy(String(c ?? "")))).filter((r) => r.some((c) => c !== "")); if (all.length < 2) throw new CsvError("I found no data rows. The first line should hold column names, with data below it.");
  const W = Math.max(...all.map((r) => r.length)); if (W < 2) throw new CsvError("I found only one column. Check that the values are separated by commas."); if (W > LIMIT.cols) throw new CsvError(`This file has ${W} columns. The limit is ${LIMIT.cols}.`); if (all.length - 1 > LIMIT.rows) throw new CsvError(`This file has ${(all.length - 1).toLocaleString("en-IN")} rows. The limit is 5,000, so try a smaller extract.`);
  const seen = new Map<string, number>(); const head = Array.from({ length: W }, (_, i) => { const n = (all[0][i] || `Column ${i + 1}`).slice(0, 60); const k = (seen.get(n) ?? 0) + 1; seen.set(n, k); return k > 1 ? `${n} (${k})` : n; });
  const body = all.slice(1), note: string[] = []; let fixed = 0, bad = 0, blanks = 0; const out: (string | number | null)[][] = body.map(() => new Array(W).fill(null)); const sample: string[] = []; const said = new Set<number>(); const say = (a: string, b: string | number, c: number) => { if (sample.length < 4 && a && !said.has(c)) { said.add(c); sample.push(`${a.slice(0, 24)} → ${String(b).slice(0, 24)}`); } };
  const cols: Col[] = head.map((name, c) => {
    const v = body.map((r) => r[c] ?? ""), full = v.filter((s) => !EMPTY.test(s)); const B = v.length - full.length; blanks += B; const need = Math.max(1, full.length * 0.8); let order: "dmy" | "mdy" = "dmy", kind: Kind = "text", wrong = 0;
    const num = full.filter((s) => toNumber(s) !== null).length, dat = full.filter((s) => toDate(s) !== null).length;
    if (full.length && dat >= need) { kind = "date"; const p = full.map((s) => s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}/)).filter(Boolean) as RegExpMatchArray[]; if (p.some((m) => +m[2] > 12) && !p.some((m) => +m[1] > 12)) order = "mdy"; else if (p.length && !p.some((m) => +m[1] > 12)) note.push(`Dates in "${name}" could be read two ways. I read them as day first.`); }
    else if (full.length && num >= need) { kind = "number"; if (/(^|[\s_-])(id|code|no|number|phone|pin|zip)$/i.test(name) || (/id$/i.test(name) && new Set(full).size > full.length * 0.5)) kind = "id"; }
    else if (/(^|[\s_-])(id|code)$/i.test(name)) kind = "id";
    const common = new Map<string, Map<string, number>>(); if (kind === "text") for (const s of full) { const k = s.toLowerCase(); if (!common.has(k)) common.set(k, new Map()); const m = common.get(k)!; m.set(s, (m.get(s) ?? 0) + 1); }
    const best = new Map([...common].map(([k, m]) => [k, [...m].sort((a, b) => +/^[A-Z][a-z]/.test(b[0]) - +/^[A-Z][a-z]/.test(a[0]) || b[1] - a[1])[0][0]]));
    v.forEach((s, i) => { if (EMPTY.test(s)) return; const raw = String(table.length ? body[i][c] : s); let x: string | number | null = s; if (kind === "number") x = toNumber(s); else if (kind === "date") x = toDate(s, order); else if (kind === "text") x = best.get(s.toLowerCase()) ?? s; if (x === null) { wrong++; return; } if (String(x) !== raw) { fixed++; say(raw, x, c); } out[i][c] = x; });
    bad += wrong; return { name, kind, blanks: B, bad: wrong, distinct: new Set(out.map((r) => r[c]).filter((x) => x !== null)).size };
  });
  const keys = new Set<string>(), rows = out.filter((r) => { const k = JSON.stringify(r); if (keys.has(k)) return false; keys.add(k); return true; });
  return { file, cols, rows, read: body.length, dup: body.length - rows.length, fixed, blanks, bad, note, sample };
}
const short = (n: number) => Math.round(n * 100) / 100;
/** Columns that can be used on each side of the chart. mea -1 = count rows */
export const choices = (d: Clean) => ({ dims: d.cols.map((c, i) => ({ c, i })).filter(({ c }) => c.kind === "date" || (c.kind === "text" && c.distinct >= 2 && c.distinct <= Math.max(20, d.rows.length * 0.5))).map((x) => x.i), meas: [...d.cols.map((c, i) => ({ c, i })).filter(({ c }) => c.kind === "number").map((x) => x.i), -1] });
export function pick(d: Clean): { dim: number; mea: number } | null { const { dims, meas } = choices(d); if (!dims.length) return null; const like = (q: RegExp) => meas.find((i) => i >= 0 && q.test(d.cols[i].name)); const mea = like(/revenue|sales|total/i) ?? like(/amount|value|cost/i) ?? meas[0]; const t = dims.filter((i) => d.cols[i].kind === "text").sort((a, b) => d.cols[a].distinct - d.cols[b].distinct); const date = dims.find((i) => d.cols[i].kind === "date"); return { dim: date !== undefined && new Set(d.rows.map((r) => String(r[date] ?? "").slice(0, 7))).size > 2 ? date : t[0] ?? date!, mea }; }
export function chart(d: Clean, dim: number, mea: number): Chart {
  const date = d.cols[dim].kind === "date"; const ds = d.rows.map((r) => r[dim]).filter(Boolean).map(String); const months = new Set(ds.map((s) => s.slice(0, 7))).size; const cut = !date ? 0 : months > 24 ? 4 : months > 1 ? 7 : 10; const m = new Map<string, number>();
  for (const r of d.rows) { if (r[dim] === null) continue; const k = cut ? String(r[dim]).slice(0, cut) : String(r[dim]); const v = mea < 0 ? 1 : r[mea]; if (typeof v !== "number") continue; m.set(k, (m.get(k) ?? 0) + v); }
  let it = [...m].map(([name, value]) => ({ name, value: short(value) })); it = date ? it.sort((a, b) => (a.name < b.name ? -1 : 1)) : it.sort((a, b) => b.value - a.value); const top = date ? 24 : 8; const more = Math.max(0, it.length - top); if (more) it = date ? it.slice(-top) : it.slice(0, top);
  if (cut === 7) it = it.map((x) => ({ ...x, name: `${MON[+x.name.slice(5) - 1].replace(/^./, (c) => c.toUpperCase())} ${x.name.slice(2, 4)}` })); return { dim, mea, kind: date ? "column" : "bar", title: `${mea < 0 ? "Rows" : d.cols[mea].name} by ${date ? ({ 4: "year", 7: "month", 10: "day" } as Record<number, string>)[cut] : d.cols[dim].name}`, items: it, more };
}
export function summary(d: Clean, c: Chart): string[] {
  const s: string[] = []; const f = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 }); if (c.items.length) { const hi = c.items.reduce((a, b) => (b.value > a.value ? b : a)); s.push(`${hi.name} is highest, at ${f(hi.value)}${c.mea < 0 ? " rows" : ""}.`); if (c.kind === "column" && c.items.length > 1) { const a = c.items[0], b = c.items[c.items.length - 1]; s.push(b.value === a.value ? `The first and last points are equal.` : `${b.name} is ${b.value > a.value ? "higher" : "lower"} than ${a.name}.`); } }
  if (c.mea >= 0) { const v = d.rows.map((r) => r[c.mea]).filter((x): x is number => typeof x === "number"); const t = v.reduce((a, b) => a + b, 0); s.push(`Total ${d.cols[c.mea].name}: ${f(short(t))}. Average per row: ${f(short(t / Math.max(1, v.length)))}.`); } return s;
}
/** Cleaned copy for download. Text that a spreadsheet could run as a formula is made harmless */
export const toCsv = (d: Clean) => [d.cols.map((c) => c.name), ...d.rows].map((r) => r.map((x) => { let s = x === null ? "" : String(x); if (typeof x !== "number" && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(",")).join("\r\n");
export async function parse(text: string, name: string) { if (!text.trim()) throw new CsvError("This file is empty. Choose a file with a header row and some data."); const P = (await import("papaparse")).default; const r = P.parse<string[]>(text.replace(/^\ufeff/, ""), { skipEmptyLines: "greedy", preview: LIMIT.rows + 2 }); if (!r.data.length || text.includes("\u0000")) throw new CsvError("I could not read this as a CSV file. It may be an Excel file with a changed name."); const q = r.errors.find((e) => e.type === "Quotes"); const d = clean(r.data, name); if (q) d.note.push(`Line ${(q.row ?? 0) + 1} has an unclosed quote, so rows near it may be joined.`); return d; }
