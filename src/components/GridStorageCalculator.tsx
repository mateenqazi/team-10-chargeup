import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Battery, Gauge, Zap, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { Listing } from "@/lib/listings";

export function GridStorageCalculator({ fleets }: { fleets: Listing[] }) {
  const [needKwh, setNeedKwh] = useState(2000);
  const [windowH, setWindowH] = useState(3);
  const [reservedKwh, setReservedKwh] = useState(500);

  const totalAvailable = useMemo(() => fleets.reduce((s, f) => s + f.capacityKwh, 0), [fleets]);
  const free = Math.max(0, totalAvailable - reservedKwh);
  const shortfall = Math.max(0, needKwh - free);
  const requiredPowerKw = Math.ceil(needKwh / Math.max(1, windowH));

  // Greedy fleet allocation: largest first until need is covered.
  const allocation = useMemo(() => {
    const sorted = [...fleets].sort((a, b) => b.capacityKwh - a.capacityKwh);
    let remaining = needKwh;
    const picked: { fleet: Listing; kwh: number }[] = [];
    for (const f of sorted) {
      if (remaining <= 0) break;
      const take = Math.min(f.capacityKwh, remaining);
      picked.push({ fleet: f, kwh: take });
      remaining -= take;
    }
    return picked;
  }, [fleets, needKwh]);

  const estCost = allocation.reduce((s, a) => s + a.kwh * a.fleet.pricePerKwh, 0);

  return (
    <Card className="p-6 border-border/60">
      <div className="flex items-start justify-between flex-wrap gap-2 mb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <Gauge className="h-3.5 w-3.5" /> Storage & coverage planner
          </div>
          <h3 className="text-lg font-semibold mt-1">Match demand to available fleets</h3>
        </div>
        {shortfall > 0 ? (
          <Badge className="bg-destructive/15 text-destructive border-destructive/30 gap-1">
            <AlertTriangle className="h-3 w-3" /> {shortfall.toLocaleString()} kWh short
          </Badge>
        ) : (
          <Badge className="bg-primary/15 text-primary border-primary/30 gap-1">
            <CheckCircle2 className="h-3 w-3" /> Demand fully covered
          </Badge>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-5">
          <Row icon={<Zap className="h-4 w-4" />} label="Energy needed" value={needKwh} unit="kWh" min={100} max={20000} step={100} onChange={setNeedKwh} />
          <Row icon={<Gauge className="h-4 w-4" />} label="Dispatch window" value={windowH} unit="h" min={1} max={12} step={1} onChange={setWindowH} />
          <Row icon={<Battery className="h-4 w-4" />} label="Already reserved" value={reservedKwh} unit="kWh" min={0} max={Math.max(1000, totalAvailable)} step={100} onChange={setReservedKwh} />

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border/60">
            <Tile label="Available capacity" value={`${free.toLocaleString()} kWh`} accent />
            <Tile label="Required power" value={`${requiredPowerKw.toLocaleString()} kW`} />
            <Tile label="Fleets online" value={fleets.length.toString()} />
            <Tile label="Est. spend" value={`€${estCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} />
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Suggested allocation
          </div>
          <div className="space-y-2 max-h-72 overflow-auto pr-1">
            {allocation.length === 0 ? (
              <div className="text-sm text-muted-foreground">No fleets matched.</div>
            ) : (
              allocation.map((a) => {
                const pct = (a.kwh / needKwh) * 100;
                return (
                  <div key={a.fleet.id} className="rounded-lg border border-border/60 p-3 bg-secondary/30">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium truncate mr-2">{a.fleet.provider}</span>
                      <span className="font-mono text-xs">{a.kwh.toLocaleString()} kWh</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
                      <span>{a.fleet.location} · €{a.fleet.pricePerKwh}/kWh</span>
                      <span>{pct.toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 bg-secondary rounded mt-2 overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

function Row({ icon, label, value, unit, min, max, step, onChange }: { icon: React.ReactNode; label: string; value: number; unit: string; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-sm font-medium"><span className="text-primary">{icon}</span> {label}</div>
        <span className="font-mono text-sm tabular-nums">{value.toLocaleString()} <span className="text-muted-foreground">{unit}</span></span>
      </div>
      <Slider value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} />
    </div>
  );
}

function Tile({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-lg border border-border/60 p-3 ${accent ? "bg-primary/10" : "bg-secondary/40"}`}>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`font-mono font-semibold ${accent ? "text-primary" : ""}`}>{value}</div>
    </div>
  );
}