import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAppointments, type DispatchLog } from "@/lib/appointments";
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { format, startOfDay, subDays } from "date-fns";
import { Activity, Battery, Euro, Zap } from "lucide-react";

export function EnergyDashboard() {
  const { dispatchLog } = useAppointments();

  const totals = useMemo(() => {
    const kwh = dispatchLog.reduce((s, d) => s + d.powerKw * d.durationH, 0);
    const spend = dispatchLog.reduce((s, d) => s + d.powerKw * d.durationH * d.pricePerKwh, 0);
    const sessions = dispatchLog.length;
    const fleets = new Set(dispatchLog.map((d) => d.fleetId)).size;
    return { kwh, spend, sessions, fleets };
  }, [dispatchLog]);

  const daily = useMemo(() => buildDaily(dispatchLog, 30), [dispatchLog]);
  const byFleet = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of dispatchLog) m.set(d.fleetName, (m.get(d.fleetName) || 0) + d.powerKw * d.durationH);
    return Array.from(m, ([name, kwh]) => ({ name, kwh: Math.round(kwh) }))
      .sort((a, b) => b.kwh - a.kwh)
      .slice(0, 8);
  }, [dispatchLog]);

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-4 gap-4">
        <Stat icon={<Zap className="h-5 w-5" />} label="Energy received" value={`${Math.round(totals.kwh).toLocaleString()} kWh`} accent />
        <Stat icon={<Euro className="h-5 w-5" />} label="Total spend" value={`€${totals.spend.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} />
        <Stat icon={<Activity className="h-5 w-5" />} label="Dispatch sessions" value={totals.sessions.toString()} />
        <Stat icon={<Battery className="h-5 w-5" />} label="Fleets used" value={totals.fleets.toString()} />
      </div>

      <Card className="p-5 border-border/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-primary">Energy received · 30-day timeline</div>
            <h3 className="text-lg font-semibold mt-1">All dispatched power</h3>
          </div>
          <Badge variant="outline">{daily.length} days</Badge>
        </div>
        <div className="h-64">
          {dispatchLog.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="dailyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={4} />
                <YAxis tick={{ fontSize: 10 }} width={42} unit=" kWh" />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="kwh" name="kWh received" stroke="var(--primary)" strokeWidth={2} fill="url(#dailyFill)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      <Card className="p-5 border-border/60">
        <div className="mb-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">Top contributing fleets</div>
          <h3 className="text-lg font-semibold mt-1">Where your power came from</h3>
        </div>
        <div className="h-64">
          {byFleet.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byFleet} layout="vertical" margin={{ left: 80, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" tick={{ fontSize: 10 }} unit=" kWh" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={140} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="kwh" fill="var(--primary)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  );
}

function buildDaily(log: DispatchLog[], days: number) {
  const today = startOfDay(new Date());
  const buckets: { label: string; kwh: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = subDays(today, i);
    buckets.push({ label: format(day, "MMM d"), kwh: 0 });
  }
  for (const d of log) {
    const idx = days - 1 - Math.floor((today.getTime() - startOfDay(new Date(d.at)).getTime()) / 86400000);
    if (idx >= 0 && idx < days) buckets[idx].kwh += d.powerKw * d.durationH;
  }
  return buckets.map((b) => ({ ...b, kwh: Math.round(b.kwh) }));
}

function Stat({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent?: boolean }) {
  return (
    <Card className={`p-5 border-border/60 ${accent ? "bg-[image:var(--gradient-soft)]" : ""}`}>
      <div className="flex items-center gap-2 text-muted-foreground text-sm">
        <span className={accent ? "text-primary" : ""}>{icon}</span> {label}
      </div>
      <div className="text-3xl font-bold mt-2">{value}</div>
    </Card>
  );
}

function Empty() {
  return (
    <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
      No dispatch sessions yet — use the regulator below to start.
    </div>
  );
}