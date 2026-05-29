import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useAppointments, type FleetSize } from "@/lib/appointments";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookAppointmentDialog } from "@/components/BookAppointmentDialog";
import { Calendar, Euro, TrendingUp, Zap, Plus, Building2, Truck, Activity, BatteryCharging } from "lucide-react";
import { format } from "date-fns";
import { EnergyDashboard } from "@/components/EnergyDashboard";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { AnimatedBackground } from "@/components/AnimatedBackground";

const batteryHealthSeries = Array.from({ length: 12 }, (_, i) => ({
  month: `M${i + 1}`,
  soh: Math.round((100 - i * 0.18) * 10) / 10,
  cycles: 14 + i * 11,
}));

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — GreenFlow" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const { appointments, totalEarnings } = useAppointments();
  const navigate = useNavigate();
  const [bookOpen, setBookOpen] = useState(false);
  const [size, setSize] = useState<FleetSize>("small");

  useEffect(() => {
    if (!isAuthenticated) navigate({ to: "/login", search: { mode: "login", redirect: "/dashboard", role: "fleet" } });
    else if (user?.role === "grid") navigate({ to: "/grid" });
  }, [isAuthenticated, user, navigate]);

  if (!user || user.role !== "fleet") return null;

  const mine = appointments.filter((a) => a.userEmail === user.email);
  const upcoming = mine.filter((a) => a.status === "scheduled");
  const earnings = totalEarnings(user.email);
  const totalKwh = mine.reduce((s, a) => s + a.vehicleCount * 38, 0); // rough
  const sessions = mine.length * 14;

  const open = (s: FleetSize) => { setSize(s); setBookOpen(true); };

  return (
    <div className="relative min-h-screen bg-background">
      <AnimatedBackground variant="fleet" />
      <SiteHeader />
      <main className="container mx-auto px-6 py-12">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase mb-2">Fleet dashboard</span>
            <h1 className="text-4xl font-bold tracking-tight">Welcome back, {user.name}</h1>
            <p className="text-muted-foreground mt-1">Track earnings and manage your dispatch appointments.</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => open("small")} variant="outline" size="lg" className="h-12">
              <Truck className="h-4 w-4 mr-2" /> Private owner (&gt;20 EVs)
            </Button>
            <Button onClick={() => open("enterprise")} size="lg" className="h-12 bg-primary hover:bg-primary/90">
              <Building2 className="h-4 w-4 mr-2" /> Enterprise (20+ EVs)
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-5 mb-10">
          <Stat icon={<Euro className="h-5 w-5" />} label="Total earned" value={`€${earnings.toLocaleString()}`} accent />
          <Stat icon={<TrendingUp className="h-5 w-5" />} label="This month" value={`€${Math.round(earnings * 0.18).toLocaleString()}`} />
          <Stat icon={<Zap className="h-5 w-5" />} label="kWh delivered" value={totalKwh.toLocaleString()} />
          <Stat icon={<Calendar className="h-5 w-5" />} label="Sessions" value={sessions.toString()} />
        </div>

        <Card className="p-6 border-border/60">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Your appointments</h2>
            <Button size="sm" variant="ghost" onClick={() => open("small")}>
              <Plus className="h-4 w-4 mr-1" /> Book another
            </Button>
          </div>

          {mine.length === 0 ? (
            <div className="text-center py-14 text-muted-foreground">
              <Calendar className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p>No appointments yet. Book your first onboarding visit.</p>
              <Button onClick={() => open("small")} className="mt-4 bg-primary hover:bg-primary/90">Book appointment</Button>
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {mine.map((a) => (
                <div key={a.id} className="py-4 flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <div className="font-semibold flex items-center gap-2">
                      {a.company}
                      <Badge variant={a.status === "scheduled" ? "default" : "secondary"} className={a.status === "scheduled" ? "bg-primary/15 text-primary border-primary/30" : ""}>
                        {a.status}
                      </Badge>
                      <Badge variant="outline" className="text-xs">{a.fleetSize === "enterprise" ? "Enterprise" : "Private owner"}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {format(new Date(a.date), "PPP")} · {a.timeSlot} — {a.address}, {a.city}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">Projected / yr</div>
                    <div className="font-semibold text-primary">€{a.estimatedAnnualRevenue.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Smart-meter telemetry */}
        <section className="mt-12">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="h-5 w-5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">Smart-meter telemetry</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Live data from your depot</h2>
          <p className="text-muted-foreground mt-1 mb-6">Streamed from the smart meters installed at your sites — tracked, analysed and auditable.</p>
          <EnergyDashboard />
        </section>

        {/* Battery health */}
        <section className="mt-12">
          <div className="flex items-center gap-2 mb-2">
            <BatteryCharging className="h-5 w-5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">Battery health</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Fleet state-of-health</h2>
          <p className="text-muted-foreground mt-1 mb-6">
            Average SoH across your fleet over the last year.{" "}
            <Link to="/assessment-plan" className="text-primary hover:underline">Add Battery-as-a-Service</Link>{" "}
            for proactive replacement and end-of-life management.
          </p>
          <Card className="p-5 border-border/60">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={batteryHealthSeries} margin={{ left: 0, right: 16, top: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" domain={[90, 100]} tick={{ fontSize: 11 }} unit="%" width={42} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} width={42} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line yAxisId="left" type="monotone" dataKey="soh" name="State of health (%)" stroke="var(--primary)" strokeWidth={3} dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="cycles" name="Cycles / month" stroke="var(--muted-foreground)" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </section>

        {upcoming.length === 0 && mine.length > 0 && (
          <p className="text-sm text-muted-foreground mt-4">
            <Link to="/listings" className="text-primary hover:underline">Browse the marketplace</Link> while you wait.
          </p>
        )}
      </main>
      <SiteFooter />
      <BookAppointmentDialog open={bookOpen} onOpenChange={setBookOpen} fleetSize={size} />
    </div>
  );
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