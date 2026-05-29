import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, MapPin, Phone } from "lucide-react";

export function SiteFooter() {
  return (
    <footer id="contact" className="border-t border-border/60 bg-secondary/40 mt-24">
      <div className="container mx-auto px-6 py-16 grid gap-12 md:grid-cols-3">
        <div className="space-y-4">
          <Logo />
          <p className="text-sm text-muted-foreground max-w-xs">
            The B2B marketplace turning idle EV fleets into Europe's largest distributed battery.
          </p>
        </div>
        <div className="space-y-3 text-sm">
          <h4 className="font-semibold text-foreground">Get in touch</h4>
          <div className="flex items-center gap-2 text-muted-foreground"><Mail className="h-4 w-4 text-primary" /><span>hello@greenflow.energy</span></div>
          <div className="flex items-center gap-2 text-muted-foreground"><Phone className="h-4 w-4 text-primary" /><span>+49 30 1234 5678</span></div>
          <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4 text-primary" /><span>Friedrichstraße 68, Berlin</span></div>
        </div>
        <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
          <h4 className="font-semibold text-foreground">Ask us anything</h4>
          <Input placeholder="Your work email" type="email" required />
          <Button type="submit" className="w-full bg-primary hover:bg-primary/90">Contact us</Button>
        </form>
      </div>
      <div className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} GreenFlow GmbH · Powering the grid, one parked EV at a time.
      </div>
    </footer>
  );
}