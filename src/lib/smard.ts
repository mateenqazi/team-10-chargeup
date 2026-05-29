// SMARD.de public market data fetcher.
// Day-ahead price (filter 4169) and total electricity demand (filter 410)
// at hourly resolution. CORS is enabled on smard.de chart_data endpoints.

export type SmardPoint = { t: number; v: number | null };

// Route via our same-origin server proxy to avoid browser CORS.
const BASE = "/api/public/smard";

export const SMARD_FILTERS = {
  priceDayAhead: 4169, // €/MWh
  totalLoad: 410, // MW
} as const;

async function latestTimestamp(filter: number, region = "DE"): Promise<number> {
  const r = await fetch(`${BASE}/${filter}/${region}/index_hour.json`, { cache: "no-store" });
  if (!r.ok) throw new Error(`SMARD index ${filter} failed: ${r.status}`);
  const j = (await r.json()) as { timestamps: number[] };
  return j.timestamps[j.timestamps.length - 1];
}

async function fetchWeek(filter: number, ts: number, region = "DE"): Promise<SmardPoint[]> {
  const r = await fetch(`${BASE}/${filter}/${region}/${filter}_${region}_hour_${ts}.json`);
  if (!r.ok) throw new Error(`SMARD data ${filter} failed: ${r.status}`);
  const j = (await r.json()) as { series: [number, number | null][] };
  return j.series.map(([t, v]) => ({ t, v }));
}

export async function fetchSmardSeries(filter: number, weeks = 1): Promise<SmardPoint[]> {
  const latest = await latestTimestamp(filter);
  const WEEK = 7 * 24 * 60 * 60 * 1000;
  const targets = Array.from({ length: weeks }, (_, i) => latest - i * WEEK);
  const chunks = await Promise.all(targets.map((t) => fetchWeek(filter, t).catch(() => [])));
  const all = chunks.flat().filter((p) => p.v !== null);
  all.sort((a, b) => a.t - b.t);
  // de-dupe by timestamp
  const seen = new Set<number>();
  return all.filter((p) => (seen.has(p.t) ? false : (seen.add(p.t), true)));
}

// €/MWh -> €/kWh
export const priceEurPerKwh = (mwh: number) => mwh / 1000;

// Buy/sell spread heuristic: utilities typically pay a discount vs the
// day-ahead clearing price for V2G and charge a premium for delivery.
export function buySellFromSpot(spotEurPerMwh: number): { buy: number; sell: number } {
  const spot = priceEurPerKwh(spotEurPerMwh);
  return {
    buy: Math.max(0.05, spot * 0.85), // what fleet earns when discharging
    sell: Math.max(0.08, spot * 1.15), // what grid pays end consumer
  };
}

export function summarize(points: SmardPoint[]) {
  const vs = points.map((p) => p.v as number);
  if (!vs.length) return { min: 0, max: 0, avg: 0, latest: 0 };
  const sum = vs.reduce((a, b) => a + b, 0);
  return {
    min: Math.min(...vs),
    max: Math.max(...vs),
    avg: sum / vs.length,
    latest: vs[vs.length - 1],
  };
}