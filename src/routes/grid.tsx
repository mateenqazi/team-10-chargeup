import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useUserListings } from "@/lib/userListings";
import { useAppointments } from "@/lib/appointments";
import { allListings, type Listing } from "@/lib/listings";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Activity, Search, Zap, Gauge, Battery, MapPin } from "lucide-react";
import { SellerLogo } from "@/components/SellerLogo";
import { SmardLoadChart } from "@/components/SmardLoadChart";
import { GridStorageCalculator } from "@/components/GridStorageCalculator";
import { EnergyDashboard } from "@/components/EnergyDashboard";
import { AnimatedBackground } from "@/components/AnimatedBackground";

export const Route = createFileRoute("/grid")({
  head: () => ({ meta: [{ title: "Grid console — GreenFlow" }] }),
  component: GridConsole,
});

function GridConsole() {
  const { user, isAuthenticated } = useAuth();
  const { userListings } = useUserListings();
  const { dispatchLog, addDispatch } = useAppointments();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [minCap, setMinCap] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) navigate({ to: "/login", search: { mode: "login", redirect: "/grid", role: "grid" } });
    else if (user?.role === "fleet") navigate({ to: "/dashboard" });
  }, [isAuthenticated, user, navigate]);

  if (!user || user.role !== "grid") return null;

  const fleets = useMemo<Listing[]>(() => [...userListings, ...allListings], [userListings]);
  const filtered = fleets.filter((f) => {
    const q = query.trim().toLowerCase();
    if (q && !`${f.provider} ${f.location}`.toLowerCase().includes(q)) return false;
    if (f.capacityKwh < minCap) return false;
    return true;
  });

  const totalKwh = filtered.reduce((s, f) => s + f.capacityKwh, 0);
  const dispatchedToday = dispatchLog
    .filter((d) => new Date(d.at).toDateString() === new Date().toDateString())
    .reduce((s, d) => s + d.powerKw * d.durationH, 0);

  return (
    <div className="relative min-h-screen bg-background">
      <AnimatedBackground variant="grid" />
      <SiteHeader />
      <main className="container mx-auto px-6 py-12">
        <div className="mb-8">
          <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase mb-2">Grid operator console</span>
          <h1 className="text-4xl font-bold tracking-tight">Live fleet marketplace</h1>
          <p className="text-muted-foreground mt-1">Dispatch idle EV battery capacity in real time.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-5 mb-8">
          <Metric icon={<Battery className="h-5 w-5" />} label="Total available" value={`${totalKwh.toLocaleString()} kWh`} accent />
          <Metric icon={<Zap className="h-5 w-5" />} label="Fleets online" value={filtered.length.toString()} />
          <Metric icon={<Activity className="h-5 w-5" />} label="Dispatched today" value={`${Math.round(dispatchedToday).toLocaleString()} kWh`} />
        </div>

        <div className="mb-8">
          <EnergyDashboard />
        </div>

        <div className="mb-8">
          <SmardLoadChart />
        </div>

        <div className="mb-8">
          <GridStorageCalculator fleets={filtered} />
        </div>

        <Card className="p-5 border-border/60 mb-6 flex flex-col md:flex-row gap-4 md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by provider or location" className="pl-9 h-11" />
          </div>
          <div className="flex items-center gap-3 md:w-80">
            <span className="text-xs text-muted-foreground whitespace-nowrap">Min capacity</span>
            <Slider value={[minCap]} onValueChange={([v]) => setMinCap(v)} min={0} max={5000} step={100} className="flex-1" />
            <span className="text-xs font-mono w-20 text-right">{minCap} kWh</span>
          </div>
        </Card>

        <div className="grid gap-4">
          {filtered.slice(0, 24).map((f) => (
            <FleetRow key={f.id} fleet={f} onDispatch={(power, dur) => {
              addDispatch({
                id: `dsp-${Date.now().toString(36)}`,
                fleetId: f.id,
                fleetName: f.provider,
                powerKw: power,
                durationH: dur,
                pricePerKwh: f.pricePerKwh,
                at: new Date().toISOString(),
              });
              toast.success(`Dispatched ${power} kW × ${dur}h from ${f.provider}`);
            }} />
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function FleetRow({ fleet, onDispatch }: { fleet: Listing; onDispatch: (powerKw: number, durationH: number) => void }) {
  const maxKw = Math.min(500, Math.round(fleet.capacityKwh / 4));
  const [power, setPower] = useState(Math.round(maxKw / 2));
  const [duration, setDuration] = useState(2);
  const energy = power * duration;
  const cost = energy * fleet.pricePerKwh;

  return (
    <Card className="p-5 border-border/60 hover:border-primary/40 transition">
      <div className="grid lg:grid-cols-[1fr_auto] gap-5 items-center">
        <div className="flex items-start gap-4">
          <SellerLogo name={fleet.provider} size={56} />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold">{fleet.provider}</h3>
              <Badge variant="outline" className="text-xs"><MapPin className="h-3 w-3 mr-1" /> {fleet.location}</Badge>
              <Badge className="bg-primary/15 text-primary border-primary/30 text-xs">Green {fleet.greenScore}</Badge>
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              {fleet.capacityKwh.toLocaleString()} kWh available · {fleet.vehicles} vehicles · €{fleet.pricePerKwh}/kWh · {fleet.available}
            </div>
          </div>
        </div>

        <div className="lg:w-[420px] rounded-xl bg-secondary/50 p-4 border border-border/60">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-3">
            <Gauge className="h-3.5 w-3.5" /> DISPATCH REGULATOR
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>Power</span><span className="font-mono">{power} kW</span>
              </div>
              <Slider value={[power]} onValueChange={([v]) => setPower(v)} min={10} max={maxKw} step={5} />
            </div>
            <div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>Duration</span><span className="font-mono">{duration} h</span>
              </div>
              <Slider value={[duration]} onValueChange={([v]) => setDuration(v)} min={1} max={8} step={1} />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border/60">
              <div className="text-xs text-muted-foreground">
                {energy} kWh · <span className="text-foreground font-semibold">€{cost.toFixed(2)}</span>
              </div>
              <Button size="sm" onClick={() => onDispatch(power, duration)} className="bg-primary hover:bg-primary/90">
                Dispatch now
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function Metric({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent?: boolean }) {
  return (
    <Card className={`p-5 border-border/60 ${accent ? "bg-[image:var(--gradient-soft)]" : ""}`}>
      <div className="flex items-center gap-2 text-muted-foreground text-sm">
        <span className={accent ? "text-primary" : ""}>{icon}</span> {label}
      </div>
      <div className="text-3xl font-bold mt-2">{value}</div>
    </Card>
  );
}