import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Battery, Car, Gauge, TrendingUp, Zap, RefreshCw } from "lucide-react";
import { fetchSmardSeries, SMARD_FILTERS, buySellFromSpot, summarize, type SmardPoint } from "@/lib/smard";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { format } from "date-fns";

// Deterministic number formatter to avoid SSR/client locale mismatch
const fmt = (n: number) => {
  const rounded = Math.round(n);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export function RevenueCalculator() {
  const [evs, setEvs] = useState(50);
  const [capacity, setCapacity] = useState(75); // kWh per EV
  const [availPct, setAvailPct] = useState(40); // % of battery for V2G
  const [cyclesPerWeek, setCycles] = useState(4);

  const [series, setSeries] = useState<SmardPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setErr(null);
    fetchSmardSeries(SMARD_FILTERS.priceDayAhead, 1)
      .then((s) => setSeries(s))
      .catch((e) => setErr(e.message ?? "Failed to load SMARD data"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const stats = useMemo(() => summarize(series), [series]);
  const { buy: buyNow, sell: sellNow } = buySellFromSpot(stats.latest || 80);
  const { buy: buyAvg, sell: sellAvg } = buySellFromSpot(stats.avg || 80);

  const usableKwh = evs * capacity * (availPct / 100);
  const weeklyKwh = usableKwh * cyclesPerWeek;
  const annualKwh = weeklyKwh * 52;
  const spreadAvg = sellAvg - buyAvg; // not used directly; we credit fleet at buy price
  const annualRevenue = Math.round(annualKwh * buyAvg);
  const perVehicle = evs > 0 ? Math.round(annualRevenue / evs) : 0;

  const chartData = useMemo(
    () =>
      series.slice(-72).map((p) => ({
        time: p.t,
        label: format(new Date(p.t), "EEE HH:mm"),
        price: Number((((p.v as number) || 0) / 1000).toFixed(3)),
      })),
    [series],
  );

  return (
    <section className="py-20 bg-[image:var(--gradient-soft)]">
      <div className="container mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase mb-3">
            Live revenue calculator
          </span>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            See what your fleet could earn this year
          </h2>
          <p className="text-lg text-muted-foreground">
            Prices update from{" "}
            <a href="https://www.smard.de" target="_blank" rel="noreferrer" className="text-primary underline-offset-4 hover:underline">
              SMARD.de
            </a>{" "}
            — Germany's official day-ahead electricity market data.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-6 max-w-6xl mx-auto">
          {/* Sliders */}
          <Card className="p-6 md:p-8 border-border/60 shadow-[var(--shadow-glow)]">
            <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <Gauge className="h-5 w-5 text-primary" /> Your fleet
            </h3>
            <div className="space-y-6">
              <SliderRow
                icon={<Car className="h-4 w-4" />}
                label="Number of EVs"
                value={evs}
                unit=""
                min={1}
                max={500}
                step={1}
                onChange={setEvs}
              />
              <SliderRow
                icon={<Battery className="h-4 w-4" />}
                label="Battery capacity per EV"
                value={capacity}
                unit="kWh"
                min={20}
                max={150}
                step={5}
                onChange={setCapacity}
              />
              <SliderRow
                icon={<Zap className="h-4 w-4" />}
                label="Share available for V2G"
                value={availPct}
                unit="%"
                min={5}
                max={80}
                step={5}
                onChange={setAvailPct}
              />
              <SliderRow
                icon={<RefreshCw className="h-4 w-4" />}
                label="Discharge cycles per week"
                value={cyclesPerWeek}
                unit="x"
                min={1}
                max={14}
                step={1}
                onChange={setCycles}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6 pt-6 border-t border-border/60 text-sm">
              <PriceTile label="Buy price (now)" value={`€${buyNow.toFixed(3)}/kWh`} accent />
              <PriceTile label="Sell price (now)" value={`€${sellNow.toFixed(3)}/kWh`} />
              <PriceTile label="Avg buy (7d)" value={`€${buyAvg.toFixed(3)}/kWh`} />
              <PriceTile label="Avg sell (7d)" value={`€${sellAvg.toFixed(3)}/kWh`} />
            </div>
          </Card>

          {/* Results + chart */}
          <Card className="p-6 md:p-8 border-border/60 bg-card">
            <div className="flex items-start justify-between flex-wrap gap-3 mb-6">
              <div>
                <div className="text-sm text-muted-foreground">Projected annual revenue</div>
                <div className="text-5xl md:text-6xl font-bold text-primary tracking-tight">
                  €{fmt(annualRevenue)}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  ≈ €{fmt(perVehicle)} per vehicle / year
                </div>
              </div>
              <Badge className="bg-primary/15 text-primary border-primary/30">
                <TrendingUp className="h-3 w-3 mr-1" />
                {fmt(annualKwh)} kWh / yr
              </Badge>
            </div>

            <div className="rounded-xl bg-secondary/40 border border-border/60 p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  SMARD day-ahead price · last 72h
                </div>
                <button onClick={load} className="text-xs text-primary hover:underline flex items-center gap-1">
                  <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} /> Refresh
                </button>
              </div>
              <div className="h-44">
                {err ? (
                  <div className="h-full flex items-center justify-center text-xs text-destructive">{err}</div>
                ) : chartData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                    {loading ? "Loading…" : "No data"}
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                      <defs>
                        <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={11} />
                      <YAxis tick={{ fontSize: 10 }} width={42} unit="€" />
                      <Tooltip
                        contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                        formatter={(v: number) => [`€${v.toFixed(3)}/kWh`, "Price"]}
                      />
                      <ReferenceLine y={Number((stats.avg / 1000).toFixed(3))} stroke="var(--muted-foreground)" strokeDasharray="3 3" />
                      <Area type="monotone" dataKey="price" stroke="var(--primary)" strokeWidth={2} fill="url(#priceFill)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
                <Mini label="Low" value={`€${(stats.min / 1000).toFixed(3)}`} />
                <Mini label="Avg" value={`€${(stats.avg / 1000).toFixed(3)}`} />
                <Mini label="Peak" value={`€${(stats.max / 1000).toFixed(3)}`} />
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Estimate based on hourly SMARD day-ahead clearing prices. Actual V2G payouts depend on aggregator contracts, depot uptime and balancing market spreads.
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
}

function SliderRow({
  icon, label, value, unit, min, max, step, onChange,
}: { icon: React.ReactNode; label: string; value: number; unit: string; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="text-primary">{icon}</span> {label}
        </div>
        <span className="font-mono text-sm tabular-nums">
          {fmt(value)} <span className="text-muted-foreground">{unit}</span>
        </span>
      </div>
      <Slider value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} />
    </div>
  );
}

function PriceTile({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-lg border border-border/60 p-3 ${accent ? "bg-primary/10" : "bg-secondary/40"}`}>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`font-mono font-semibold ${accent ? "text-primary" : ""}`}>{value}</div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="font-mono font-semibold">{value}</div>
    </div>
  );
}