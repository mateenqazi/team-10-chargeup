import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Hero } from "@/components/Hero";
import { MarketplaceSwitcher } from "@/components/MarketplaceSwitcher";
import { ListingsGrid } from "@/components/ListingsGrid";
import { About } from "@/components/About";
import { HowItWorks } from "@/components/HowItWorks";
import { RevenueCalculator } from "@/components/RevenueCalculator";
import { FAQ } from "@/components/FAQ";
import { AnimatedBackground } from "@/components/AnimatedBackground";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GreenFlow — Turn your parked EV fleet into grid revenue" },
      { name: "description", content: "B2B Vehicle-to-Grid marketplace. List idle EV battery capacity, get matched with utilities and grid operators, earn up to €2,400 per vehicle per year." },
      { property: "og:title", content: "GreenFlow — Turn parked EVs into grid revenue" },
      { property: "og:description", content: "The B2B marketplace for Vehicle-to-Grid. List once, get paid every time your fleet balances the grid." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="relative min-h-screen bg-background">
      <AnimatedBackground variant="energy" />
      <SiteHeader />
      <main>
        <Hero />
        <RevenueCalculator />
        <ListingsGrid />
        <MarketplaceSwitcher />
        <About />
        <HowItWorks />
        <FAQ />
      </main>
      <SiteFooter />
    </div>
  );
}
