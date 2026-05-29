import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Activity,
  BatteryCharging,
  Gauge,
  LineChart as LineChartIcon,
  Recycle,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Sunrise,
  Repeat,
  TrendingDown,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Area,
  ComposedChart,
  Bar,
  ReferenceLine,
  ReferenceDot,
  Label,
} from "recharts";
import { motion } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";

export const Route = createFileRoute("/assessment-plan")({
  head: () => ({
    meta: [
      { title: "Battery health & scheduled revenue — FlexReserve" },
      {
        name: "description",
        content:
          "How FlexReserve protects fleet batteries and earns more per parked EV with scheduled V2G dispatch.",
      },
    ],
  }),
  component: AssessmentPlanPage,
});

const batteryHealthData = [
  { year: "Y0", unmanaged: 100.0, managed: 100.0, unmanagedStress: "None", managedStress: "None", minSocProtected: "Yes", highStressAvoided: 0 },
  { year: "Y1", unmanaged: 97.5, managed: 98.8, unmanagedStress: "Medium", managedStress: "Low", minSocProtected: "Yes", highStressAvoided: 18 },
  { year: "Y2", unmanaged: 95.1, managed: 97.6, unmanagedStress: "Medium", managedStress: "Low", minSocProtected: "Yes", highStressAvoided: 22 },
  { year: "Y3", unmanaged: 92.8, managed: 96.4, unmanagedStress: "High", managedStress: "Low", minSocProtected: "Yes", highStressAvoided: 27 },
  { year: "Y4", unmanaged: 90.5, managed: 95.2, unmanagedStress: "High", managedStress: "Low", minSocProtected: "Yes", highStressAvoided: 31 },
  { year: "Y5", unmanaged: 88.3, managed: 94.0, unmanagedStress: "High", managedStress: "Controlled", minSocProtected: "Yes", highStressAvoided: 34 },
  { year: "Y6", unmanaged: 86.1, managed: 92.9, unmanagedStress: "High", managedStress: "Controlled", minSocProtected: "Yes", highStressAvoided: 36 },
  { year: "Y7", unmanaged: 84.0, managed: 91.8, unmanagedStress: "High", managedStress: "Controlled", minSocProtected: "Yes", highStressAvoided: 38 },
  { year: "Y8", unmanaged: 81.9, managed: 90.7, unmanagedStress: "High", managedStress: "Controlled", minSocProtected: "Yes", highStressAvoided: 39 },
  { year: "Y9", unmanaged: 79.9, managed: 89.6, unmanagedStress: "Replacement risk", managedStress: "Controlled", minSocProtected: "Yes", highStressAvoided: 41 },
  { year: "Y10", unmanaged: 77.9, managed: 88.5, unmanagedStress: "Replacement risk", managedStress: "Controlled", minSocProtected: "Yes", highStressAvoided: 42 },
];

const revenueData = [
  { year: "Y0", standard: 0, scheduled: 0, annualScheduled: 0, wearReserve: 0, platformFee: 0, netPositiveOnly: "Yes" },
  { year: "Y1", standard: 180, scheduled: 260, annualScheduled: 260, wearReserve: 28, platformFee: 26, netPositiveOnly: "Yes" },
  { year: "Y2", standard: 360, scheduled: 520, annualScheduled: 260, wearReserve: 28, platformFee: 26, netPositiveOnly: "Yes" },
  { year: "Y3", standard: 520, scheduled: 770, annualScheduled: 250, wearReserve: 27, platformFee: 25, netPositiveOnly: "Yes" },
  { year: "Y4", standard: 670, scheduled: 1010, annualScheduled: 240, wearReserve: 26, platformFee: 24, netPositiveOnly: "Yes" },
  { year: "Y5", standard: 810, scheduled: 1240, annualScheduled: 230, wearReserve: 25, platformFee: 23, netPositiveOnly: "Yes" },
  { year: "Y6", standard: 940, scheduled: 1460, annualScheduled: 220, wearReserve: 24, platformFee: 22, netPositiveOnly: "Yes" },
  { year: "Y7", standard: 1060, scheduled: 1670, annualScheduled: 210, wearReserve: 23, platformFee: 21, netPositiveOnly: "Yes" },
  { year: "Y8", standard: 1170, scheduled: 1870, annualScheduled: 200, wearReserve: 22, platformFee: 20, netPositiveOnly: "Yes" },
  { year: "Y9", standard: 1270, scheduled: 2060, annualScheduled: 190, wearReserve: 21, platformFee: 19, netPositiveOnly: "Yes" },
  { year: "Y10", standard: 1360, scheduled: 2240, annualScheduled: 180, wearReserve: 20, platformFee: 18, netPositiveOnly: "Yes" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

function Row({ k, v, dot }: { k: string; v: string; dot?: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="flex items-center gap-1.5 text-muted-foreground">
        {dot && <span className="h-2 w-2 rounded-sm" style={{ background: dot }} />}
        {k}
      </span>
      <span className="font-medium text-foreground tabular-nums">{v}</span>
    </div>
  );
}

function BatteryTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  return (
    <div className="rounded-lg border border-border/60 bg-background/95 backdrop-blur px-3 py-2 text-xs shadow-xl space-y-1 min-w-[240px]">
      <div className="font-semibold text-foreground">Year {label}</div>
      <Row k="Unmanaged dispatch" v={`${row.unmanaged}%`} dot="hsl(12 88% 55%)" />
      <Row k="Scheduled plan" v={`${row.managed}%`} dot="hsl(160 70% 42%)" />
      <div className="h-px bg-border/60 my-1" />
      <Row k="Unmanaged stress" v={row.unmanagedStress} />
      <Row k="Scheduled stress" v={row.managedStress} />
      <Row k="Min morning SoC protected" v={row.minSocProtected} />
      <Row k="High-stress sessions avoided" v={`${row.highStressAvoided}/yr`} />
    </div>
  );
}

function RevenueTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  return (
    <div className="rounded-lg border border-border/60 bg-background/95 backdrop-blur px-3 py-2 text-xs shadow-xl space-y-1 min-w-[260px]">
      <div className="font-semibold text-foreground">Year {label}</div>
      <Row k="Standard cumulative" v={`€${row.standard.toLocaleString()}`} dot="hsl(220 10% 55%)" />
      <Row k="Scheduled cumulative" v={`€${row.scheduled.toLocaleString()}`} dot="hsl(160 70% 42%)" />
      <Row k="Annual scheduled" v={`€${row.annualScheduled}`} dot="hsl(160 60% 70%)" />
      <div className="h-px bg-border/60 my-1" />
      <Row k="Battery wear reserve" v={`€${row.wearReserve}`} />
      <Row k="Platform fee" v={`€${row.platformFee}`} />
      <Row k="Net-positive dispatch only" v={row.netPositiveOnly} />
    </div>
  );
}

function Mini({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-xl bg-background border border-border/60 p-4">
      <div className="flex items-center gap-2 text-primary text-sm font-semibold">
        {icon}
        {title}
      </div>
      <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{body}</p>
    </div>
  );
}

function AssessmentPlanPage() {
  return (
    <div className="relative min-h-screen bg-background flex flex-col">
      <AnimatedBackground variant="battery" />
      <header className="container mx-auto px-6 py-6 flex items-center justify-between">
        <Logo />
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> <span>Back to site</span>
        </Link>
      </header>

      <main className="flex-1 container mx-auto px-6 py-16 max-w-5xl">
        <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase mb-3">
          FlexReserve · Battery Guard
        </span>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
          Two promises: protect the battery, earn more per parked EV
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">
          FlexReserve only dispatches when the battery can stay inside safe operating limits — and only when the market
          window clears every cost threshold. Below is how we model the two promises for a typical fleet van.
        </p>

        {/* SECTION 1 — Battery degradation */}
        <section className="mt-16">
          <div className="flex items-center gap-2 mb-2">
            <BatteryCharging className="h-5 w-5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Section 1 · Battery health
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            How your battery degrades — and how we slow it down
          </h2>
          <p className="text-muted-foreground mt-3 max-w-3xl leading-relaxed">
            Battery ageing depends on cycle depth, temperature, charge rate, time spent at high SoC, and how often the
            battery is used for dispatch. FlexReserve slows avoidable degradation by enforcing SoC guardrails, limiting
            discharge depth, avoiding high-stress windows, and blocking dispatch events that do not clear the
            battery-wear threshold.
          </p>
          <p className="mt-3 text-sm font-medium text-foreground/80 max-w-3xl">
            We do not chase every possible energy trade. We only dispatch when the battery can stay inside safe
            operating limits.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {[
              {
                icon: <TrendingDown className="h-4 w-4" />,
                title: "Depth of discharge",
                body: "Deep discharge cycles create more battery stress. FlexReserve limits how much energy can be taken from each vehicle during approved dispatch windows.",
              },
              {
                icon: <Thermometer className="h-4 w-4" />,
                title: "Temperature protection",
                body: "High temperatures accelerate battery ageing. Dispatch is blocked or reduced when battery or ambient conditions enter high-stress zones.",
              },
              {
                icon: <Sunrise className="h-4 w-4" />,
                title: "Minimum morning SoC",
                body: "Fleet operations always come first. Vehicles are never discharged below the required departure SoC needed for tomorrow's routes.",
              },
              {
                icon: <Repeat className="h-4 w-4" />,
                title: "Cycle frequency cap",
                body: "Repeated cycling can reduce long-term battery value. FlexReserve caps dispatch frequency per vehicle and rotates usage across the fleet.",
              },
            ].map((c, i) => (
              <motion.div
                key={c.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-40px" }}
                custom={i}
              >
                <Card className="p-5 border-border/60 h-full">
                  <div className="flex items-center gap-2 text-primary text-sm font-semibold mb-1.5">
                    {c.icon}
                    {c.title}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{c.body}</p>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
            <Card className="p-5 md:p-6 mt-8 border-border/60">
              <div className="mb-4">
                <h3 className="font-semibold text-lg">Battery capacity retained over 10 years</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Illustrative model for a 75 kWh electric fleet van under two operating strategies.
                </p>
              </div>
              <div className="h-[380px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={batteryHealthData} margin={{ left: 8, right: 24, top: 12, bottom: 24 }}>
                    <defs>
                      <linearGradient id="managedArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(160 70% 42%)" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="hsl(160 70% 42%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                      dataKey="year"
                      tick={{ fontSize: 11 }}
                      label={{
                        value: "Years in service",
                        position: "insideBottom",
                        offset: -10,
                        style: { fontSize: 11, fill: "var(--muted-foreground)" },
                      }}
                    />
                    <YAxis
                      domain={[70, 100]}
                      tick={{ fontSize: 11 }}
                      unit="%"
                      width={52}
                      label={{
                        value: "Retained capacity",
                        angle: -90,
                        position: "insideLeft",
                        style: { fontSize: 11, fill: "var(--muted-foreground)", textAnchor: "middle" },
                      }}
                    />
                    <Tooltip content={<BatteryTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <ReferenceLine y={80} stroke="hsl(40 90% 50%)" strokeDasharray="6 4">
                      <Label
                        value="80% — Replacement planning zone"
                        position="insideTopRight"
                        style={{ fontSize: 10, fill: "hsl(40 90% 40%)" }}
                      />
                    </ReferenceLine>
                    <Area type="monotone" dataKey="managed" stroke="none" fill="url(#managedArea)" legendType="none" />
                    <Line
                      type="monotone"
                      dataKey="unmanaged"
                      name="Unmanaged dispatch"
                      stroke="hsl(12 88% 55%)"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      animationDuration={1400}
                    />
                    <Line
                      type="monotone"
                      dataKey="managed"
                      name="Scheduled plan with Battery Guard"
                      stroke="hsl(160 70% 42%)"
                      strokeWidth={3}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      animationDuration={1400}
                      animationBegin={300}
                    />
                    <ReferenceDot x="Y5" y={94.0} r={5} fill="hsl(160 70% 42%)" stroke="var(--background)" strokeWidth={2}>
                      <Label
                        value="Y5: +5.7 pts"
                        position="top"
                        style={{ fontSize: 10, fontWeight: 600, fill: "hsl(160 70% 30%)" }}
                      />
                    </ReferenceDot>
                    <ReferenceDot x="Y10" y={88.5} r={5} fill="hsl(160 70% 42%)" stroke="var(--background)" strokeWidth={2}>
                      <Label
                        value="Y10: +10.6 pts"
                        position="top"
                        style={{ fontSize: 10, fontWeight: 600, fill: "hsl(160 70% 30%)" }}
                      />
                    </ReferenceDot>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
            <div className="rounded-2xl border border-primary/30 bg-[image:var(--gradient-soft)] p-6 md:p-7 mt-6">
              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-lg">Battery Guard rules</h3>
              </div>
              <ol className="grid md:grid-cols-2 gap-x-8 gap-y-2 text-sm text-foreground/90 list-decimal list-inside marker:text-primary marker:font-semibold">
                <li>
                  Minimum departure SoC: <span className="font-medium">80% always protected</span>
                </li>
                <li>
                  Maximum V2G discharge depth:{" "}
                  <span className="font-medium">15–20% per approved window</span>
                </li>
                <li>
                  High-temperature sessions: <span className="font-medium">blocked automatically</span>
                </li>
                <li>
                  Route-critical vehicles: <span className="font-medium">excluded from dispatch</span>
                </li>
                <li className="md:col-span-2">
                  Low-margin dispatch:{" "}
                  <span className="font-medium">rejected if revenue does not beat battery wear cost</span>
                </li>
              </ol>
            </div>
          </motion.div>
          <p className="text-xs text-muted-foreground mt-3 italic">
            Battery health curves are illustrative planning outputs, not OEM warranty predictions.
          </p>
        </section>

        {/* SECTION 2 — Revenue */}
        <section className="mt-20">
          <div className="flex items-center gap-2 mb-2">
            <LineChartIcon className="h-5 w-5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Section 2 · Revenue
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Scheduled plan earns more — for longer</h2>
          <p className="text-muted-foreground mt-3 max-w-3xl leading-relaxed">
            FlexReserve does not dispatch whenever energy demand appears. It selects only the windows where projected
            revenue exceeds energy cost, battery wear reserve, platform fee, and fleet margin. That means fewer
            low-value cycles, stronger long-term battery health, and higher cumulative net value.
          </p>
          <p className="mt-3 text-sm font-medium text-foreground/80 max-w-3xl">
            The best plan is not the plan that dispatches most often. The best plan is the one that earns more per
            battery-stress unit.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {[
              { label: "Annual net V2G income", value: "€180–€260", unit: "per EV" },
              { label: "Battery wear reserve", value: "€20–€35", unit: "per EV / year" },
              { label: "Approved parked nights", value: "220–250", unit: "nights / year" },
              { label: "Minimum morning SoC", value: "80%", unit: "enforced" },
            ].map((m, i) => (
              <motion.div
                key={m.label}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                custom={i}
              >
                <Card className="p-5 border-border/60 h-full">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">{m.label}</div>
                  <div className="text-2xl font-bold text-foreground mt-2 tabular-nums">{m.value}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{m.unit}</div>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
            <Card className="p-5 md:p-6 mt-8 border-border/60">
              <div className="mb-4">
                <h3 className="font-semibold text-lg">Cumulative net revenue per EV over 10 years</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Estimated net flexibility income after battery wear reserve and platform fee.
                </p>
              </div>
              <div className="h-[380px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={revenueData} margin={{ left: 8, right: 24, top: 12, bottom: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                      dataKey="year"
                      tick={{ fontSize: 11 }}
                      label={{
                        value: "Years",
                        position: "insideBottom",
                        offset: -10,
                        style: { fontSize: 11, fill: "var(--muted-foreground)" },
                      }}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      width={64}
                      tickFormatter={(v) => `€${v}`}
                      label={{
                        value: "Cumulative net €",
                        angle: -90,
                        position: "insideLeft",
                        style: { fontSize: 11, fill: "var(--muted-foreground)", textAnchor: "middle" },
                      }}
                    />
                    <Tooltip content={<RevenueTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar
                      dataKey="annualScheduled"
                      name="Annual scheduled revenue"
                      fill="hsl(160 60% 78%)"
                      radius={[4, 4, 0, 0]}
                      barSize={18}
                      animationDuration={1200}
                    />
                    <Line
                      type="monotone"
                      dataKey="standard"
                      name="Standard dispatch (cumulative)"
                      stroke="hsl(220 10% 45%)"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      animationDuration={1400}
                    />
                    <Line
                      type="monotone"
                      dataKey="scheduled"
                      name="Scheduled plan (cumulative)"
                      stroke="hsl(160 70% 42%)"
                      strokeWidth={3}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      animationDuration={1400}
                      animationBegin={300}
                    />
                    <ReferenceDot x="Y5" y={1240} r={5} fill="hsl(160 70% 42%)" stroke="var(--background)" strokeWidth={2}>
                      <Label
                        value="Y5: +€430"
                        position="top"
                        style={{ fontSize: 10, fontWeight: 600, fill: "hsl(160 70% 30%)" }}
                      />
                    </ReferenceDot>
                    <ReferenceDot x="Y10" y={2240} r={5} fill="hsl(160 70% 42%)" stroke="var(--background)" strokeWidth={2}>
                      <Label
                        value="Y10: +€880"
                        position="top"
                        style={{ fontSize: 10, fontWeight: 600, fill: "hsl(160 70% 30%)" }}
                      />
                    </ReferenceDot>
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                Revenue shown is net of estimated battery wear reserve and platform fee.
              </p>
            </Card>
          </motion.div>

          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
            <div className="rounded-2xl border border-border/60 bg-secondary/40 p-6 md:p-7 mt-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-lg">Why the scheduled plan earns more</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                <Mini
                  icon={<Gauge className="h-4 w-4" />}
                  title="Avoids low-price windows"
                  body="The system only dispatches when market revenue clears all cost thresholds."
                />
                <Mini
                  icon={<BatteryCharging className="h-4 w-4" />}
                  title="Protects long-term eligibility"
                  body="Healthier batteries stay useful for more revenue-generating years."
                />
                <Mini
                  icon={<Repeat className="h-4 w-4" />}
                  title="Rotates across the fleet"
                  body="No single vehicle carries all dispatch stress."
                />
                <Mini
                  icon={<ShieldCheck className="h-4 w-4" />}
                  title="Rejects unprofitable cycles"
                  body="If revenue does not beat energy cost, wear, platform fee and fleet margin, dispatch is blocked."
                />
              </div>
            </div>
          </motion.div>
        </section>

        {/* What's included */}
        <section className="mt-16">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">What's included — and what's optional</h2>
          <div className="grid md:grid-cols-3 gap-5 mt-6">
            <Card className="p-6 border-border/60">
              <Badge variant="outline" className="mb-3">
                Included
              </Badge>
              <div className="flex items-center gap-2 mb-2">
                <Activity className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-lg">Smart-meter telemetry</h3>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                At standard rates we install smart meters at your depot and stream live load, dispatch and revenue data
                into your{" "}
                <Link to="/dashboard" className="text-primary hover:underline">
                  profile dashboard
                </Link>{" "}
                — so every kWh is tracked and auditable.
              </p>
            </Card>
            <Card className="p-6 border-primary/40 bg-[image:var(--gradient-soft)]">
              <Badge className="mb-3 bg-primary/15 text-primary border-primary/30" variant="outline">
                Add-on
              </Badge>
              <div className="flex items-center gap-2 mb-2">
                <Gauge className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-lg">Scheduled dispatch plan</h3>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                A per-vehicle schedule tuned for maximum profit and longer battery life — driven by market price
                forecasts, your duty cycles and cell-level health signals.
              </p>
            </Card>
            <Card className="p-6 border-primary/40 bg-[image:var(--gradient-soft)]">
              <Badge className="mb-3 bg-primary/15 text-primary border-primary/30" variant="outline">
                Add-on
              </Badge>
              <div className="flex items-center gap-2 mb-2">
                <Recycle className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-lg">Battery-as-a-Service</h3>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                We monitor each pack per charge cycle and across its full life, swap it at the optimal moment and handle
                end-of-life — repurposing it into stationary storage or recycling responsibly.
              </p>
            </Card>
          </div>
        </section>

        {/* Model assumptions */}
        <section className="mt-16">
          <div className="rounded-2xl border border-dashed border-border/70 p-6 md:p-8 bg-muted/30">
            <h2 className="text-xl md:text-2xl font-bold tracking-tight">Model assumptions</h2>
            <p className="text-sm text-muted-foreground mt-3 leading-relaxed max-w-3xl">
              The graphs above are illustrative planning outputs, not guaranteed commercial results. Actual results
              depend on vehicle model, battery chemistry, charger power, route schedule, energy prices, market access,
              weather, and battery condition.
            </p>
            <ul className="grid md:grid-cols-2 gap-x-8 gap-y-1.5 mt-4 text-sm text-foreground/90 list-disc list-inside marker:text-primary">
              <li>75 kWh electric fleet van</li>
              <li>Depot-based overnight parking</li>
              <li>220–250 available parked nights per year</li>
              <li>Minimum departure SoC: 80%</li>
              <li>Bidirectional charging hardware assumed for V2G scenarios</li>
              <li>Dispatch limited to approved windows</li>
              <li>Revenue shown after platform fee and battery wear reserve</li>
              <li>Battery health curves are illustrative, not OEM warranty predictions</li>
            </ul>
          </div>
        </section>

        <div className="mt-14 flex flex-wrap gap-3">
          <Link
            to="/get-started"
            className="inline-flex items-center justify-center h-11 px-6 rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition"
          >
            Book an assessment
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center h-11 px-6 rounded-md border border-border font-medium hover:bg-secondary transition"
          >
            See dashboard demo
          </Link>
        </div>
      </main>
    </div>
  );
}
