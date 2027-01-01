/* SAMPLE values for the four project worlds. All invented. The page and the 3D sets read the same numbers. */
export const JOURNEY = [
  { place: "Reception", data: "Records the appointment and the centre." }, { place: "Consultation", data: "Records the doctor and the service." }, { place: "Scan room", data: "Records the scan and the waiting time." },
  { place: "Laboratory", data: "Records the test and when it was ready." }, { place: "Procedure ward", data: "Records the procedure and its revenue." }, { place: "Dashboard", data: "All five steps meet in one report." },
];
const k = (n: number) => `₹${n} lakh`, pc = (n: number) => `${n}%`;
export const BI = [
  { name: "Finance", short: "Finance", what: "net sales", v: [42, 47, 45, 56], f: k }, { name: "Sales", short: "Sales", what: "orders", v: [310, 342, 365, 401], f: String }, { name: "Executive", short: "Executive", what: "of target reached", v: [88, 93, 91, 104], f: pc },
  { name: "Marketing", short: "Marketing", what: "of leads converted", v: [12, 14, 17, 16], f: pc }, { name: "Supply chain", short: "Supply", what: "delivered on time", v: [81, 84, 90, 93], f: pc },
];
export const DEMAND = (d: number) => (d < 25 ? "very quiet" : d < 50 ? "quiet" : d < 75 ? "busy" : "full season");
export const ROOMS = 132; export const hotel = (d: number) => { const price = Math.round((3200 + d * 46) / 50) * 50, rooms = Math.round(ROOMS * (0.22 + 0.74 * (d / 100))); return { price, rooms, all: ROOMS, income: price * rooms }; };
export const MONTH7 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"].map((n, i) => ({ n, v: [2, 4, 3, 6, 4, 3, 5][i] }));
