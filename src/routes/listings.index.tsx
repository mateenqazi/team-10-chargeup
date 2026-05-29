import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { allListings } from "@/lib/listings";
import { useUserListings } from "@/lib/userListings";
import { SellerLogo } from "@/components/SellerLogo";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowUpRight, Car, ChevronLeft, ChevronRight, Clock, MapPin, Search, Star, Zap } from "lucide-react";
import { toast } from "sonner";
import { AnimatedBackground } from "@/components/AnimatedBackground";

export const Route = createFileRoute("/listings/")({
  head: () => ({
    meta: [
      { title: "All listings — GreenFlow" },
      { name: "description", content: "Browse 50 verified V2G fleet listings. Filter by capacity, price, location and contract window." },
    ],
  }),
  component: ListingsPage,
});

type SortKey = "price-asc" | "price-desc" | "capacity-desc" | "rating-desc";

function ListingsPage() {
  const { isAuthenticated } = useAuth();
  const { userListings } = useUserListings();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      toast.info("Sign in to browse all listings");
      navigate({ to: "/login", search: { mode: "login", redirect: "/listings" } });
    }
  }, [isAuthenticated, navigate]);

  const [query, setQuery] = useState("");
  const [minCap, setMinCap] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<SortKey>("price-asc");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;

  const filtered = useMemo(() => {
    const pool = [...userListings, ...allListings];
    let list = pool.filter((l) => {
      if (query && !`${l.provider} ${l.location}`.toLowerCase().includes(query.toLowerCase())) return false;
      if (minCap && l.capacityKwh < Number(minCap)) return false;
      if (maxPrice && l.pricePerKwh > Number(maxPrice)) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc": return a.pricePerKwh - b.pricePerKwh;
        case "price-desc": return b.pricePerKwh - a.pricePerKwh;
        case "capacity-desc": return b.capacityKwh - a.capacityKwh;
        case "rating-desc": return b.rating - a.rating;
      }
    });
    return list;
  }, [query, minCap, maxPrice, sort, userListings]);

  useEffect(() => {
    setPage(1);
  }, [query, minCap, maxPrice, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="container mx-auto px-6 py-32 text-center">
          <p className="text-muted-foreground">Redirecting to sign in…</p>
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background">
      <AnimatedBackground variant="marketplace" />
      <SiteHeader />
      <main className="container mx-auto px-6 py-12">
        <div className="mb-10">
          <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase mb-3">
            Marketplace
          </span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">All fleet listings</h1>
          <p className="text-muted-foreground mt-3">
            Showing {pageItems.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}
            –{(currentPage - 1) * PAGE_SIZE + pageItems.length} of {filtered.length} fleets
            {filtered.length !== allListings.length + userListings.length && (
              <> (filtered from {allListings.length + userListings.length})</>
            )}
            .
          </p>
        </div>

        <Card className="p-5 mb-8 border-border/60">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="md:col-span-1">
              <Label htmlFor="q" className="text-xs">Search</Label>
              <div className="relative mt-1.5">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="q" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Provider or city" className="pl-9" />
              </div>
            </div>
            <div>
              <Label htmlFor="cap" className="text-xs">Min capacity (kWh)</Label>
              <Input id="cap" type="number" min="0" value={minCap} onChange={(e) => setMinCap(e.target.value)} placeholder="0" className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="price" className="text-xs">Max price (€/kWh)</Label>
              <Input id="price" type="number" step="0.01" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="0.50" className="mt-1.5" />
            </div>
            <div>
              <Label className="text-xs">Sort</Label>
              <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="price-asc">Price: low to high</SelectItem>
                  <SelectItem value="price-desc">Price: high to low</SelectItem>
                  <SelectItem value="capacity-desc">Capacity: largest</SelectItem>
                  <SelectItem value="rating-desc">Rating: best</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {(query || minCap || maxPrice) && (
            <div className="mt-4">
              <Button variant="ghost" size="sm" onClick={() => { setQuery(""); setMinCap(""); setMaxPrice(""); }}>
                Clear filters
              </Button>
            </div>
          )}
        </Card>

        {filtered.length === 0 ? (
          <Card className="p-16 text-center text-muted-foreground border-border/60">
            No listings match your filters.
          </Card>
        ) : (
          <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((l) => (
              <Link key={l.id} to="/listings/$id" params={{ id: l.id }} className="group">
                <Card className="p-5 h-full border-border/60 hover:border-primary/50 hover:shadow-[var(--shadow-glow)] transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <SellerLogo name={l.provider} size={44} />
                    <ArrowUpRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition" />
                  </div>
                  <Badge className="bg-accent text-accent-foreground hover:bg-accent mb-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary mr-1.5 animate-pulse" />
                    Available
                  </Badge>
                  <h3 className="font-bold leading-tight">{l.provider}</h3>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                    <MapPin className="h-3.5 w-3.5" /> {l.location}
                  </div>
                  <div className="my-4 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-primary">€{l.pricePerKwh.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground">/ kWh</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2"><Zap className="h-4 w-4 text-primary" /><span className="font-medium">{l.capacityKwh.toLocaleString()} kWh</span></div>
                    <div className="flex items-center gap-2"><Car className="h-4 w-4 text-primary" /><span className="font-medium">{l.vehicles} EVs</span></div>
                    <div className="flex items-center gap-2 col-span-2"><Clock className="h-4 w-4 text-primary" /><span className="text-muted-foreground text-xs">{l.available}</span></div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1"><Star className="h-4 w-4 fill-primary text-primary" /><span className="font-semibold">{l.rating}</span></div>
                    <span className="text-xs text-muted-foreground">Green {l.greenScore}/100</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
          {totalPages > 1 && (
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onChange={(p) => {
                setPage(p);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          )}
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  const pages: (number | "…")[] = [];
  const add = (n: number | "…") => pages.push(n);
  const window: number[] = [];
  for (let p = Math.max(2, page - 1); p <= Math.min(totalPages - 1, page + 1); p++) window.push(p);
  add(1);
  if (window[0] && window[0] > 2) add("…");
  window.forEach(add);
  if (window.length && window[window.length - 1] < totalPages - 1) add("…");
  if (totalPages > 1) add(totalPages);

  return (
    <nav className="mt-10 flex items-center justify-center gap-1" aria-label="Pagination">
      <Button
        variant="outline"
        size="sm"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="h-9"
      >
        <ChevronLeft className="h-4 w-4 mr-1" /> Prev
      </Button>
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e-${i}`} className="px-2 text-muted-foreground">…</span>
        ) : (
          <Button
            key={p}
            variant={p === page ? "default" : "outline"}
            size="sm"
            onClick={() => onChange(p)}
            className={`h-9 min-w-9 ${p === page ? "bg-primary hover:bg-primary/90" : ""}`}
          >
            {p}
          </Button>
        ),
      )}
      <Button
        variant="outline"
        size="sm"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        className="h-9"
      >
        Next <ChevronRight className="h-4 w-4 ml-1" />
      </Button>
    </nav>
  );
}