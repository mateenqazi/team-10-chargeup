import { Link, useNavigate } from "@tanstack/react-router";
import { topListings, allListings } from "@/lib/listings";
import { useUserListings } from "@/lib/userListings";
import { SellerLogo } from "@/components/SellerLogo";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Zap, Clock, Star, ArrowUpRight, Car, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import type { Listing } from "@/lib/listings";
import { fmtInt } from "@/lib/utils";

export function ListingsGrid() {
  const { isAuthenticated } = useAuth();
  const { userListings } = useUserListings();
  const navigate = useNavigate();

  const handleViewAll = () => {
    if (isAuthenticated) {
      navigate({ to: "/listings" });
    } else {
      toast.info("Sign in to browse all 50 listings");
      navigate({ to: "/login", search: { mode: "login", redirect: "/listings" } });
    }
  };

  return (
    <section id="listings" className="container mx-auto px-6 py-20">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-10 gap-4">
        <div>
          <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase mb-3">
            Top earners this week
          </span>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            Top earners this week
          </h2>
        </div>
        <p className="text-muted-foreground max-w-md">
          Hand-picked fleets delivering the strongest yield right now. Browse the full marketplace for {allListings.length}+ more.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {[...userListings, ...topListings].slice(0, 3).map((l, i) => (
          <ListingCard key={l.id} l={l} />
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center gap-3">
        <Button
          size="lg"
          onClick={handleViewAll}
          className="bg-primary hover:bg-primary/90 h-12 px-8 text-base"
        >
          {!isAuthenticated && <Lock className="h-4 w-4 mr-2" />}
          View all listings
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
        {!isAuthenticated && (
          <p className="text-xs text-muted-foreground">
            Sign in required · demo: <span className="font-mono">demo@greenflow.energy</span> / <span className="font-mono">demo1234</span>
          </p>
        )}
      </div>
    </section>
  );
}

function ListingCard({ l }: { l: Listing }) {
  return (
    <Link to="/listings/$id" params={{ id: l.id }} className="group">
      <Card className="p-6 h-full border-border/60 hover:border-primary/50 hover:shadow-[var(--shadow-glow)] transition-all duration-300">
        <div className="flex items-start justify-between mb-4">
          <SellerLogo name={l.provider} size={48} />
          <ArrowUpRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition" />
        </div>
        <Badge className="bg-accent text-accent-foreground hover:bg-accent mb-2">
          <span className="h-1.5 w-1.5 rounded-full bg-primary mr-1.5 animate-pulse" />
          Available
        </Badge>
        <h3 className="font-bold text-lg leading-tight">{l.provider}</h3>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
          <MapPin className="h-3.5 w-3.5" /> {l.location}
        </div>

        <div className="my-5 flex items-baseline gap-1">
          <span className="text-4xl font-bold text-primary">€{l.pricePerKwh.toFixed(2)}</span>
          <span className="text-sm text-muted-foreground">/ kWh</span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            <span className="font-medium">{fmtInt(l.capacityKwh)} kWh</span>
          </div>
          <div className="flex items-center gap-2">
            <Car className="h-4 w-4 text-primary" />
            <span className="font-medium">{l.vehicles} EVs</span>
          </div>
          <div className="flex items-center gap-2 col-span-2">
            <Clock className="h-4 w-4 text-primary" />
            <span className="text-muted-foreground">{l.available}</span>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-border/60 flex items-center justify-between text-sm">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-primary text-primary" />
            <span className="font-semibold">{l.rating}</span>
          </div>
          <span className="text-xs text-muted-foreground">Green score {l.greenScore}/100</span>
        </div>
      </Card>
    </Link>
  );
}