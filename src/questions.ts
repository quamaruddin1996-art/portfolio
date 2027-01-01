/* SQL lab: four real queries. "trace" lets the 3D scene follow the same rows through filter, join and group. */
export type Question = { q: string; sql: string; trace: string; unit: "money" | "count"; col: [string, string]; read: (rows: [string, number][]) => string };
const T = (cond: string, group: string, join = "") => `SELECT CASE WHEN ${cond} THEN 1 ELSE 0 END AS keep, ${group} AS grp FROM visits v JOIN centres c ON c.centre_id = v.centre_id ${join} ORDER BY v.visit_id`;
export const QUESTIONS: Question[] = [
  { q: "Which centres earn the most?", unit: "money", col: ["Centre", "Revenue"],
    sql: `SELECT c.centre_name,
       SUM(v.revenue) AS revenue
FROM visits AS v
JOIN centres AS c
  ON c.centre_id = v.centre_id
WHERE v.status = 'completed'
GROUP BY c.centre_name
ORDER BY revenue DESC;`,
    trace: T("v.status = 'completed'", "c.centre_name"), read: (r) => `${r[0][0]} earns the most in this sample.` },
  { q: "Is Centre C growing month by month?", unit: "money", col: ["Month", "Revenue"],
    sql: `SELECT strftime('%Y-%m', v.visit_date) AS month,
       SUM(v.revenue) AS revenue
FROM visits AS v
JOIN centres AS c
  ON c.centre_id = v.centre_id
WHERE v.status = 'completed'
  AND c.centre_name = 'Centre C'
GROUP BY month
ORDER BY month;`,
    trace: T("v.status = 'completed' AND c.centre_name = 'Centre C'", "strftime('%Y-%m', v.visit_date)"), read: (r) => { const a = r[0][1], b = r[r.length - 1][1]; return b > a ? "Yes. The last month is higher than the first in this sample." : "No. The last month is not higher than the first in this sample."; } },
  { q: "Which services bring in the most patients?", unit: "count", col: ["Service", "Patients"],
    sql: `SELECT s.service_name,
       COUNT(DISTINCT v.patient_id) AS patients
FROM visits AS v
JOIN services AS s
  ON s.service_id = v.service_id
WHERE v.status = 'completed'
GROUP BY s.service_name
ORDER BY patients DESC;`,
    trace: T("v.status = 'completed'", "s.service_name", "JOIN services s ON s.service_id = v.service_id"), read: (r) => `${r[0][0]} reaches the most patients in this sample.` },
  { q: "Which doctors have the most cancellations?", unit: "count", col: ["Doctor", "Cancelled"],
    sql: `SELECT d.doctor_name,
       COUNT(*) AS cancelled
FROM visits AS v
JOIN doctors AS d
  ON d.doctor_id = v.doctor_id
WHERE v.status = 'cancelled'
GROUP BY d.doctor_name
HAVING COUNT(*) >= 5
ORDER BY cancelled DESC;`,
    trace: T("v.status = 'cancelled'", "d.doctor_name", "JOIN doctors d ON d.doctor_id = v.doctor_id"), read: (r) => `${r[0][0]} has the most cancelled appointments in this sample.` },
];
