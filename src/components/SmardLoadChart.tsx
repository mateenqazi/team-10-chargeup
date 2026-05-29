import { useEffect, useMemo, useState } from "react";
import { fetchSmardSeries, SMARD_FILTERS, summarize, type SmardPoint } from "@/lib/smard";
import {
  ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, Tooltip, ReferenceLine, CartesianGrid,
} from "recharts";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, TrendingDown, TrendingUp, RefreshCw } from "lucide-react";

export function SmardLoadChart() {
  const [load, setLoad] = useState<SmardPoint[]>([]);
  const [price, setPrice] = useState<SmardPoint[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    setLoading(true);
    Promise.all([
      fetchSmardSeries(SMARD_FILTERS.totalLoad, 1).then(setLoad).catch(() => {}),
      fetchSmardSeries(SMARD_FILTERS.priceDayAhead, 1).then(setPrice).catch(() => {}),
    ]).finally(() => setLoading(false));
  };
  useEffect(refresh, []);

  const loadStats = useMemo(() => summarize(load), [load]);
  const peakTs = useMemo(() => load.find((p) => p.v === loadStats.max)?.t, [load, loadStats.max]);
  const lowTs = useMemo(() => load.find((p) => p.v === loadStats.min)?.t, [load, loadStats.min]);

  const data = useMemo(() => {
    const priceMap = new Map(price.map((p) => [p.t, p.v]));
    return load.slice(-72).map((p) => ({
      t: p.t,
      label: format(new Date(p.t), "EEE HH:mm"),
      loadGw: p.v ? Number(((p.v as number) / 1000).toFixed(2)) : null,
      priceEur: priceMap.has(p.t) ? Number((((priceMap.get(p.t) as number) || 0) / 1000).toFixed(3)) : null,
    }));
  }, [load, price]);

  return (
    <Card className="p-5 border-border/60">
      <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <Activity className="h-3.5 w-3.5" /> SMARD demand & price overlay — last 72h
          </div>
          <h3 className="text-lg font-semibold mt-1">Dispatch where the grid pays the most</h3>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1"><TrendingUp className="h-3 w-3 text-destructive" /> Peak {(loadStats.max / 1000).toFixed(1)} GW {peakTs ? `· ${format(new Date(peakTs), "EEE HH:mm")}` : ""}</Badge>
          <Badge variant="outline" className="gap-1"><TrendingDown className="h-3 w-3 text-primary" /> Low {(loadStats.min / 1000).toFixed(1)} GW {lowTs ? `· ${format(new Date(lowTs), "EEE HH:mm")}` : ""}</Badge>
          <button onClick={refresh} className="text-xs text-primary hover:underline flex items-center gap-1">
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      <div className="h-72">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
            {loading ? "Loading SMARD data…" : "No SMARD data available"}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="loadFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={11} />
              <YAxis yAxisId="left" tick={{ fontSize: 10 }} width={42} unit=" GW" />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} width={50} unit="€" />
              <Tooltip
                contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
              />
              <ReferenceLine yAxisId="left" y={Number((loadStats.avg / 1000).toFixed(2))} stroke="var(--muted-foreground)" strokeDasharray="3 3" label={{ value: "avg", fontSize: 10, fill: "var(--muted-foreground)" }} />
              <Area yAxisId="left" type="monotone" dataKey="loadGw" name="Grid demand (GW)" stroke="var(--primary)" strokeWidth={2} fill="url(#loadFill)" />
              <Line yAxisId="right" type="monotone" dataKey="priceEur" name="Spot €/kWh" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        Source: <a className="text-primary hover:underline" href="https://www.smard.de" target="_blank" rel="noreferrer">SMARD.de</a> · German federal energy market platform
      </p>
    </Card>
  );
}