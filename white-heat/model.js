// White Heat — data and arithmetic. No DOM, so tests/model.test.mjs can load it.
(function (root) {
  "use strict";

  // METR, Q4 2026 capability update, figure 10 (TH1.1 and TH2 combined).
  // [model, release date, 50% horizon in minutes, 80% interval low, high, was it the frontier?]
  const HORIZON = [
    ["GPT-4o", "2024-05-13", 7.11, 4.62, 10.72, 1],
    ["o1", "2024-12-05", 35.25, 21.08, 53.85, 1],
    ["GPT-5", "2025-08-07", 180.56, 119.96, 266.35, 1],
    ["Claude Opus 4.5", "2025-11-24", 275.37, 179.14, 412.97, 1],
    ["Claude Opus 4.6", "2026-02-05", 384.05, 245.22, 579.82, 1],
    ["GPT-5.4", "2026-03-05", 356.67, 246.71, 502.14, 0],
    ["Claude Opus 4.7", "2026-04-16", 502.97, 328.04, 750.49, 1],
    ["GPT-5.5", "2026-04-23", 664.34, 464.17, 935.81, 1],
    ["Claude Opus 4.8", "2026-05-28", 710.61, 467.11, 1027.66, 1],
    ["Claude Fable 5", "2026-06-09", 934.74, 657.13, 1393.64, 1],
    ["GPT-5.6 Sol", "2026-07-09", 716.59, 485.70, 1015.80, 0],
    ["Claude Opus 5", "2026-07-24", 1194.81, 698.59, 2386.50, 1],
    ["Claude Fable 5.1", "2026-09-01", 1812.89, 872.55, 5226.63, 1],
    ["GPT-6 Astra", "2026-09-03", 2416.33, 1000.24, 11319.20, 1],
    ["Claude Opus 5.5", "2026-09-22", 2337.38, 932.42, 10428.20, 0],
  ].map(([name, date, min, lo, hi, front]) => ({ name, date, t: yearOf(date), min, lo, hi, front: !!front }));
  const TREND = { from: yearOf("2024-05-13"), to: yearOf("2026-09-03"), a: 8.08965, b: 1643.2, months: 3.61275 };

  function yearOf(iso) { const d = new Date(iso + "T00:00:00Z"), y = d.getUTCFullYear(); const s = Date.UTC(y, 0, 1), e = Date.UTC(y + 1, 0, 1); return y + (d - s) / (e - s); }
  function trendAt(t) { return TREND.a * Math.pow(2, (t - TREND.from) * 12 / TREND.months); }

  // The pile: a cut-down Davidson–Houlden model. y = years of progress, at the
  // pace of the early 2020s, made since AI took over AI research.
  // Software supplied about half of recent progress, hence the 0.5.
  const PILE_P = 0.3;
  function pilePace(y, r, f, H) { return Math.max(0, 0.5 * f * Math.pow(10, PILE_P * (1 - 1 / r) * y) * (1 - y / H)); }
  function pile(r, f, H, years = 2, n = 240) {
    const out = [[0, 0, pilePace(0, r, f, H)]]; let y = 0; const sub = 40, dt = years / n / sub;
    for (let i = 1; i <= n; i++) { for (let k = 0; k < sub; k++) { const a = pilePace(y, r, f, H), b = pilePace(Math.min(H, y + a * dt), r, f, H); y = Math.min(H, y + dt * (a + b) / 2); } out.push([i * years / n, y, pilePace(y, r, f, H)]); }
    return out;
  }
  function pileFirstYear(r, f, H) { const p = pile(r, f, H, 1, 200); return p[p.length - 1][1]; }
  function verdict(y) { return y < 1 ? "Fizzle" : y < 3 ? "Slow burn" : y < 10 ? "Ignition" : "Detonation"; }

  const YEAR_S = 31557600;
  function researchRate(copies, speed) { return copies * speed / YEAR_S; } // person-years per second

  const SUN_W = 3.828e26, HUMAN_W = 2.0e13, EARTH_SUN_W = 1.74e17;
  const DOUBLINGS = Math.log2(SUN_W / HUMAN_W);

  // 1925 + t years becomes 2028 + t/10.
  const CENTURY = [
    ["Penicillin", 1928.70], ["Splitting the atom", 1938.96], ["The bomb", 1945.54], ["DNA", 1953.31], ["Sputnik", 1957.76],
    ["The Moon", 1969.55], ["Smallpox gone", 1980.35], ["The Web", 1991.60], ["Human genome", 2003.28], ["Smartphones", 2007.49],
    ["Gene editing", 2012.49], ["ChatGPT", 2022.91],
  ];
  const replay = (y) => 2028 + (y - 1925) / 10;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthYear = (y) => MONTHS[Math.min(11, Math.floor((y % 1) * 12))] + " " + Math.floor(y);

  // Forecast rows: [who, what, low, mid, high, right-hand note]
  const FORECASTS = [
    ["METR’s trend line", "200-hour jobs", null, 2027.54, null, "Jul 2027"],
    ["AI Futures Project", "a superhuman AI researcher", null, 2027.54, null, "Jul 2027 (65% by end 2027, 84% by end 2028)"],
    ["Metaculus crowd", "weakly general AI", null, 2027.62, null, "Aug 2027"],
    ["OpenAI’s own goal", "an automated AI researcher", null, 2028.2, null, "Mar 2028"],
    ["Forecasting Research Institute", "a year at twice the pace", null, null, null, "36% by end 2027, 61% by end 2030"],
    ["Metaculus crowd", "general AI", null, 2030.45, null, "Jun 2030"],
  ];

  const human = (m) => m < 1 ? Math.round(m * 60) + " s" : m < 90 ? Math.round(m) + " min" : m < 600 ? (m / 60).toFixed(1).replace(/\.0$/, "") + " h" : Math.round(m / 60) + " h";
  const api = { HORIZON, TREND, trendAt, yearOf, pile, pilePace, pileFirstYear, verdict, researchRate, YEAR_S, SUN_W, HUMAN_W, EARTH_SUN_W, DOUBLINGS, CENTURY, replay, monthYear, FORECASTS, human };
  root.WHModel = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
