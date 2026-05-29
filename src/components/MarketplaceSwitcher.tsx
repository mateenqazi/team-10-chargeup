import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Building2, Truck, CalendarCheck } from "lucide-react";
import { BookAppointmentDialog } from "@/components/BookAppointmentDialog";
import type { FleetSize } from "@/lib/appointments";

export function MarketplaceSwitcher() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<FleetSize>("small");

  const handleBook = (s: FleetSize) => {
    setSize(s);
    if (!isAuthenticated) {
      navigate({ to: "/login", search: { mode: "signup", redirect: "/dashboard", role: "fleet" } });
      return;
    }
    if (user?.role !== "fleet") {
      navigate({ to: "/grid" });
      return;
    }
    setOpen(true);
  };

  return (
    <section id="marketplace" className="container mx-auto px-6 py-20">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase mb-3">
          Book your appointment
        </span>
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
          One visit. Then your fleet earns on autopilot.
        </h2>
        <p className="mt-4 text-muted-foreground text-lg">
          Our engineers come on-site, install the bi-directional kit, and your batteries start earning.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5 max-w-4xl mx-auto">
        <SizeCard
          icon={<Truck className="h-7 w-7 text-primary" />}
          tag="Private owner"
          title="More than 20 EVs"
          body="Single-depot installations, plug-and-play kits, onboarded in under 4 weeks."
          bullets={["Free site survey", "Fixed-price install", "30-day pilot option"]}
          cta="Book appointment"
          onClick={() => handleBook("small")}
        />
        <SizeCard
          icon={<Building2 className="h-7 w-7 text-primary" />}
          tag="Enterprise"
          title="20+ EVs"
          body="Multi-site rollout, custom inverters, dedicated dispatch contract with utility partners."
          bullets={["Dedicated account team", "Bespoke SLA", "Capacity-market enrolment"]}
          cta="Book appointment"
          onClick={() => handleBook("enterprise")}
          highlighted
        />
      </div>

      {isAuthenticated && user?.role === "fleet" && (
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium">
            <CalendarCheck className="h-4 w-4" /> View your appointments
          </Link>
        </div>
      )}

      <BookAppointmentDialog open={open} onOpenChange={setOpen} fleetSize={size} />
    </section>
  );
}

function SizeCard({
  icon, tag, title, body, bullets, cta, onClick, highlighted,
}: {
  icon: React.ReactNode; tag: string; title: string; body: string; bullets: string[]; cta: string; onClick: () => void; highlighted?: boolean;
}) {
  return (
    <Card className={`p-8 border-border/60 hover:border-primary/50 transition-all ${highlighted ? "shadow-[var(--shadow-glow)] border-primary/40" : ""}`}>
      <div className="h-14 w-14 rounded-2xl bg-accent/60 flex items-center justify-center mb-5">{icon}</div>
      <div className="text-xs font-semibold tracking-widest text-primary uppercase mb-1">{tag}</div>
      <h3 className="text-2xl font-bold">{title}</h3>
      <p className="text-muted-foreground mt-2">{body}</p>
      <ul className="mt-5 space-y-2 text-sm">
        {bullets.map((b) => (
          <li key={b} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> <span>{b}</span>
          </li>
        ))}
      </ul>
      <Button onClick={onClick} size="lg" className="mt-6 w-full bg-primary hover:bg-primary/90 h-12">
        {cta} <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </Card>
  );
}
