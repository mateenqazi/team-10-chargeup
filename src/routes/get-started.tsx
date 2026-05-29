import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/Logo";
import { ArrowLeft, ArrowRight, Truck, Zap } from "lucide-react";
import { AnimatedBackground } from "@/components/AnimatedBackground";

export const Route = createFileRoute("/get-started")({
  head: () => ({
    meta: [
      { title: "Get started — GreenFlow" },
      { name: "description", content: "Choose your role on GreenFlow: EV fleet operator or grid / utility operator." },
    ],
  }),
  component: GetStartedPage,
});

function GetStartedPage() {
  return (
    <div className="relative min-h-screen bg-[image:var(--gradient-soft)] flex flex-col">
      <AnimatedBackground variant="compass" />
      <header className="container mx-auto px-6 py-6 flex items-center justify-between">
        <Logo />
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> <span>Back to site</span>
        </Link>
      </header>

      <main className="flex-1 container mx-auto px-6 py-12 flex flex-col items-center justify-center">
        <div className="max-w-2xl text-center mb-12">
          <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase mb-3">
            Get started
          </span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Which side of the grid are you on?
          </h1>
          <p className="mt-4 text-muted-foreground text-lg">
            GreenFlow connects parked EV fleets with grid operators. Pick the path that matches your business.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl w-full">
          <RoleCard
            href="/login"
            role="fleet"
            icon={<Truck className="h-7 w-7 text-primary" />}
            title="I run an EV fleet"
            body="Book an installation appointment, turn idle batteries into a revenue stream, and track your earnings."
            bullets={["Earn up to €2,400 / vehicle / year", "Battery-safe dispatch", "Settle in 24 hours"]}
            cta="Continue as fleet operator"
          />
          <RoleCard
            href="/login"
            role="grid"
            icon={<Zap className="h-7 w-7 text-primary" />}
            title="I operate a grid / utility"
            body="Browse the live fleet marketplace, filter by region and capacity, and dispatch energy in real time."
            bullets={["Aggregate hundreds of fleets", "Real-time dispatch console", "Utility-grade telemetry"]}
            cta="Continue as grid operator"
          />
        </div>

        <p className="mt-10 text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" search={{ mode: "login", redirect: "/", role: "fleet" }} className="text-primary hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </main>
    </div>
  );
}

function RoleCard({
  role,
  icon,
  title,
  body,
  bullets,
  cta,
}: {
  href: string;
  role: "fleet" | "grid";
  icon: React.ReactNode;
  title: string;
  body: string;
  bullets: string[];
  cta: string;
}) {
  return (
    <Card className="p-8 border-border/60 hover:border-primary/50 hover:shadow-[var(--shadow-glow)] transition-all group">
      <div className="h-14 w-14 rounded-2xl bg-accent/60 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="text-muted-foreground mt-2">{body}</p>
      <ul className="mt-5 space-y-2 text-sm">
        {bullets.map((b) => (
          <li key={b} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>{b}</span>
          </li>
        ))}
      </ul>
      <Link
        to="/login"
        search={{ mode: "signup", redirect: "/", role }}
        className="mt-6 inline-flex items-center justify-center gap-2 w-full h-12 rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition shadow-[var(--shadow-glow)]"
      >
        {cta} <ArrowRight className="h-4 w-4" />
      </Link>
    </Card>
  );
}