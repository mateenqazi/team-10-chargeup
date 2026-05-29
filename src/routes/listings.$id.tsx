import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getAnyListing, allListings, listings, premiumListings } from "@/lib/listings";
import { useAuth } from "@/lib/auth";
import { useUserListings } from "@/lib/userListings";
import { SellerLogo } from "@/components/SellerLogo";
import { MessageProviderDialog } from "@/components/MessageProviderDialog";
import { ReserveCapacityDialog } from "@/components/ReserveCapacityDialog";
import { useState } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MapPin, Zap, Clock, Star, Car, Leaf, Shield, TrendingUp, BadgeCheck } from "lucide-react";

export const Route = createFileRoute("/listings/$id")({
  loader: ({ params }) => {
    const listing = getAnyListing(params.id);
    return { listing, id: params.id };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.listing?.provider ?? "Listing"} — GreenFlow` },
      { name: "description", content: loaderData?.listing?.description ?? "GreenFlow V2G fleet listing." },
    ],
  }),
  component: ListingPage,
});

function ListingPage() {
  const { listing: staticListing, id } = Route.useLoaderData();
  const { isAuthenticated } = useAuth();
  const { userListings, getUserListing } = useUserListings();
  const [messageOpen, setMessageOpen] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const l = staticListing ?? getUserListing(id);
  if (!l) throw notFound();
  const isUserListing = !staticListing;
  const isPremium = !isUserListing && premiumListings.some((p) => p.id === l.id);
  const pool = isAuthenticated ? [...userListings, ...allListings] : [...userListings, ...listings];
  const others = pool.filter((x) => x.id !== l.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container mx-auto px-6 py-12">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to listings
        </Link>

        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex items-start gap-5">
                <SellerLogo name={l.provider} size={88} className="rounded-3xl" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <Badge className="bg-accent text-accent-foreground hover:bg-accent">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary mr-1.5 animate-pulse" />
                      Available now
                    </Badge>
                    <Badge variant="outline" className="border-primary/40 text-primary">
                      <BadgeCheck className="h-3 w-3 mr-1" /> Verified operator
                    </Badge>
                    {isUserListing && (
                      <Badge className="bg-primary/15 text-primary hover:bg-primary/15 border border-primary/30">
                        Your listing
                      </Badge>
                    )}
                  </div>
                  <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{l.provider}</h1>
                  <div className="flex items-center gap-2 text-muted-foreground mt-3">
                    <MapPin className="h-4 w-4" /> {l.location}
                    <span className="mx-2">·</span>
                    <Star className="h-4 w-4 fill-primary text-primary" /> {l.rating} rating
                  </div>
                </div>
              </div>
            </div>

            <Card className="p-6 bg-[image:var(--gradient-soft)] border-border/60">
              <p className="text-lg leading-relaxed text-foreground">{l.description}</p>
            </Card>

            <div>
              <h2 className="text-xl font-bold mb-4">Fleet details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { i: Zap, k: "Available capacity", v: `${l.capacityKwh.toLocaleString()} kWh` },
                  { i: Car, k: "Vehicles in fleet", v: `${l.vehicles} EVs` },
                  { i: Clock, k: "Discharge window", v: l.available },
                  { i: Leaf, k: "Green score", v: `${l.greenScore}/100` },
                  { i: Shield, k: "Charger type", v: "Bi-directional CCS · 11–22 kW" },
                  { i: TrendingUp, k: "Avg. response time", v: "< 800 ms" },
                ].map((d) => (
                  <Card key={d.k} className="p-5 border-border/60">
                    <d.i className="h-5 w-5 text-primary mb-2" />
                    <div className="text-xs text-muted-foreground">{d.k}</div>
                    <div className="font-semibold mt-0.5">{d.v}</div>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold mb-4">Contract terms</h2>
              <Card className="p-6 border-border/60 space-y-3 text-sm">
                <Row k="Minimum commitment" v="500 kWh per session" />
                <Row k="Settlement" v="T+1 in EUR via SEPA" />
                <Row k="SLA" v="99.4% dispatch reliability (12-mo rolling)" />
                <Row k="Battery protection" v="SoC kept between 30–90% at all times" />
                <Row k="Cancellation" v="Up to 30 min before discharge window" />
              </Card>
            </div>
          </div>

          <aside className="space-y-4">
            <Card className="p-6 border-border/60 shadow-[var(--shadow-glow)] sticky top-24">
              <div className="flex items-baseline gap-1.5">
                <span className="text-5xl font-bold text-primary">€{l.pricePerKwh.toFixed(2)}</span>
                <span className="text-muted-foreground">/ kWh</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">Asking price · negotiable above 1,000 kWh</p>

              <div className="my-5 p-4 rounded-xl bg-accent/40">
                <div className="text-xs text-muted-foreground">Total session value</div>
                <div className="text-2xl font-bold">€{(l.capacityKwh * l.pricePerKwh).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
              </div>

              <Button
                size="lg"
                className="w-full bg-primary hover:bg-primary/90 h-12"
                onClick={() => {
                  if (!isAuthenticated) {
                    toast.error("Please sign in to reserve capacity");
                    return;
                  }
                  setReserveOpen(true);
                }}
              >
                {isAuthenticated ? "Reserve this capacity" : "Sign in to reserve"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full mt-2 h-12"
                onClick={() => {
                  if (!isAuthenticated) {
                    toast.error("Please sign in to message the provider");
                    return;
                  }
                  setMessageOpen(true);
                }}
              >
                Message provider
              </Button>
              {isPremium && (
                <p className="text-xs text-primary text-center mt-3 font-medium">
                  Premium listing · visible because you're signed in
                </p>
              )}
              <p className="text-xs text-muted-foreground text-center mt-4">
                Free to reserve · charged only on delivered kWh
              </p>
            </Card>
          </aside>
        </div>

        <MessageProviderDialog
          open={messageOpen}
          onOpenChange={setMessageOpen}
          provider={l.provider}
          location={l.location}
        />
        <ReserveCapacityDialog
          open={reserveOpen}
          onOpenChange={setReserveOpen}
          provider={l.provider}
          capacityKwh={l.capacityKwh}
          totalValue={l.capacityKwh * l.pricePerKwh}
        />

        <div className="mt-20">
          <h2 className="text-2xl font-bold mb-6">Other listings you might like</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {others.map((o) => (
              <Link key={o.id} to="/listings/$id" params={{ id: o.id }}>
                <Card className="p-5 border-border/60 hover:border-primary/40 transition h-full">
                  <div className="flex items-center gap-3">
                    <SellerLogo name={o.provider} size={40} />
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{o.provider}</div>
                      <div className="text-sm text-muted-foreground truncate">{o.location}</div>
                    </div>
                  </div>
                  <div className="mt-3 text-2xl font-bold text-primary">€{o.pricePerKwh.toFixed(2)}<span className="text-sm font-normal text-muted-foreground"> / kWh</span></div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border/60 last:border-0 pb-2 last:pb-0">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-medium text-foreground">{v}</span>
    </div>
  );
}