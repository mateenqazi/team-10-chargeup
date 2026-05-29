import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Activity,
  Gauge,
  ShieldCheck,
  Wifi,
  Wrench,
  Cpu,
  Lock,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { motion } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";

export const Route = createFileRoute("/smart-meters")({
  head: () => ({
    meta: [
      { title: "Smart meters — owned, installed and maintained by FlexReserve" },
      {
        name: "description",
        content:
          "We supply, install and maintain the smart meters in your depot. You keep zero liability — we own the hardware, the connection and the data pipeline.",
      },
    ],
  }),
  component: SmartMetersPage,
});

// 24h illustrative live feed (1-second resolution compressed to hourly buckets)
const liveFeed = Array.from({ length: 24 }, (_, i) => {
  const base = 18 + Math.sin((i / 24) * Math.PI * 2) * 8;
  const evening = i >= 17 && i <= 21 ? 14 : 0;
  return {
    hour: `${String(i).padStart(2, "0")}:00`,
    kw: Math.round((base + evening + Math.random() * 3) * 10) / 10,
  };
});

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

function FeedTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border/60 bg-background/95 backdrop-blur px-3 py-2 text-xs shadow-xl">
      <div className="font-semibold">{label}</div>
      <div className="text-muted-foreground mt-1">Load: <span className="text-foreground font-medium tabular-nums">{payload[0].value} kW</span></div>
      <div className="text-muted-foreground">Sample rate: <span className="text-foreground font-medium">1s</span></div>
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

function SmartMetersPage() {
  return (
    <div className="relative min-h-screen bg-background flex flex-col">
      <AnimatedBackground variant="meter" />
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
          FlexReserve · Hardware
        </span>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
          We install the smart meters. We own them. You carry zero liability.
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">
          Every dispatch decision starts with trustworthy real-time data. That is why FlexReserve supplies, installs,
          certifies and maintains every smart meter in your depot — they remain our hardware on your wall. If anything
          breaks, it is on us.
        </p>

        {/* SECTION 1 — Live feed */}
        <section className="mt-16">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="h-5 w-5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Section 1 · Real-time telemetry
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            1-second resolution from charger to dashboard
          </h2>
          <p className="text-muted-foreground mt-3 max-w-3xl leading-relaxed">
            Our meters sit on the AC feed of every charger and on the main depot connection. Active power, reactive
            power, voltage, current and energy counters are streamed every second to our cloud — the same feed powers
            your dashboard and our dispatch engine.
          </p>

          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            <Card className="p-5 border-border/60 mt-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-primary">Last 24 hours · illustrative</div>
                  <h3 className="text-lg font-semibold mt-1">Depot active power</h3>
                </div>
                <Badge variant="outline" className="border-primary/40 text-primary">Live · 1s</Badge>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={liveFeed} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="liveFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="hour" tick={{ fontSize: 10 }} interval={2} />
                    <YAxis tick={{ fontSize: 10 }} unit=" kW" width={50} />
                    <Tooltip content={<FeedTooltip />} />
                    <Area type="monotone" dataKey="kw" stroke="var(--primary)" strokeWidth={2} fill="url(#liveFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {[
              { icon: <Gauge className="h-4 w-4" />, title: "MID-certified", body: "Class B AC meters certified under EU Measuring Instruments Directive — billing-grade accuracy ±0.5%." },
              { icon: <Wifi className="h-4 w-4" />, title: "Cellular + LAN", body: "Dual-uplink with LTE-M fallback. No reliance on your office network or your IT team." },
              { icon: <Cpu className="h-4 w-4" />, title: "Edge buffering", body: "30 days of local storage. If the link drops, no data is lost — everything backfills automatically." },
              { icon: <Lock className="h-4 w-4" />, title: "End-to-end encrypted", body: "TLS 1.3 to our cloud, signed firmware, ISO 27001 pipeline. Your data is yours — full export, any time." },
            ].map((c, i) => (
              <motion.div key={c.title} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
                <Mini {...c} />
              </motion.div>
            ))}
          </div>
        </section>

        {/* SECTION 2 — Liability */}
        <section className="mt-20">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Section 2 · Ownership & liability
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Our hardware. Our problem.
          </h2>
          <p className="text-muted-foreground mt-3 max-w-3xl leading-relaxed">
            You do not buy the meters, you do not insure them, and you do not maintain them. The meters remain assets
            on the FlexReserve balance sheet — we are the registered operator, we hold the calibration certificates,
            and we carry the liability for installation, accuracy and uptime.
          </p>

          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            <Card className="p-6 md:p-8 border-border/60 bg-[image:var(--gradient-soft)] mt-8">
              <div className="grid md:grid-cols-2 gap-x-10 gap-y-4">
                {[
                  "Certified electrician installs every meter to local code",
                  "Hardware, SIM and connectivity included — no separate bill",
                  "24/7 remote monitoring with automatic fault detection",
                  "On-site replacement within 48h if a unit fails",
                  "Periodic re-calibration handled by FlexReserve",
                  "Insurance and product liability sit with us, not you",
                  "GDPR-compliant data handling, EU data residency",
                  "Remove at any time at no cost — no lock-in",
                ].map((line) => (
                  <div key={line} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </section>

        {/* SECTION 3 — Install */}
        <section className="mt-20">
          <div className="flex items-center gap-2 mb-2">
            <Wrench className="h-5 w-5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Section 3 · Installation
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            From site survey to live data in under a week
          </h2>
          <div className="grid md:grid-cols-4 gap-4 mt-8">
            {[
              { n: "01", t: "Site survey", b: "Remote review of your single-line diagram and charger inventory." },
              { n: "02", t: "Hardware shipped", b: "Pre-provisioned meters and CTs arrive with a serial-matched install kit." },
              { n: "03", t: "Certified install", b: "Our electrician installs and energises under your existing isolation procedures." },
              { n: "04", t: "Live in dashboard", b: "Meters auto-register. First 1s sample lands in your dashboard the same day." },
            ].map((s, i) => (
              <motion.div key={s.n} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
                <div className="rounded-xl border border-border/60 bg-background p-5 h-full">
                  <div className="text-4xl font-bold text-primary/30">{s.n}</div>
                  <div className="font-semibold mt-2">{s.t}</div>
                  <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{s.b}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mt-20">
          <Card className="p-8 md:p-10 border-border/60 bg-[image:var(--gradient-soft)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-widest">
                <Zap className="h-4 w-4" /> Included in every plan
              </div>
              <h3 className="text-2xl md:text-3xl font-bold mt-2">Ready to see your depot in real time?</h3>
              <p className="text-muted-foreground mt-2 max-w-2xl">
                Book an onboarding visit — we handle the survey, the hardware, the install and the data pipeline.
              </p>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-3 text-sm font-medium hover:bg-primary/90"
            >
              Book an appointment
            </Link>
          </Card>
        </section>
      </main>
    </div>
  );
}