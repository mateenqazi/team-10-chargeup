import { Shield, Lock, BarChart3, Leaf } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

const items = [
  { icon: Shield, title: "Battery-safe by design", body: "Smart dispatch caps cycles at < 1.8%/yr degradation. We protect your warranty — and we put it in writing." },
  { icon: Lock, title: "Settlement in 24 hours", body: "Every kWh metered with utility-grade telemetry. Payouts hit your account the next business day, in EUR, no escrow tricks." },
  { icon: BarChart3, title: "Transparent pricing", body: "Live order book, public clearing prices, audit trail per session. No middleman taking a hidden cut." },
  { icon: Leaf, title: "BaFin-aligned & certified", body: "ISO 27001, GDPR compliant, BDEW-registered. Trusted by 4 of Germany's top 10 utilities." },
];

export function About() {
  return (
    <section id="about" className="container mx-auto px-6 py-20">
      <div className="max-w-3xl mb-12">
        <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase mb-3">
          Why GreenFlow
        </span>
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
          A platform built so both sides can finally trust the trade.
        </h2>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((it, i) => (
          <motion.div
            key={it.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
          >
            <Card className="p-7 border-border/60 hover:border-primary/40 hover:shadow-[var(--shadow-glow)] transition-all duration-300">
              <div className="h-11 w-11 rounded-xl bg-accent/60 flex items-center justify-center mb-4">
                <it.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">{it.title}</h3>
              <p className="text-muted-foreground mt-2 leading-relaxed">{it.body}</p>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}