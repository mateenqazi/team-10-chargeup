import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";

export function Hero() {
  const { isAuthenticated, user } = useAuth();
  return (
    <section className="relative overflow-hidden bg-background">
      <div className="absolute inset-0">
        <svg
          className="h-full w-full"
          viewBox="0 0 1200 600"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="flowStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="hsl(var(--primary) / 0)" />
              <stop offset="50%" stopColor="hsl(var(--primary) / 0.55)" />
              <stop offset="100%" stopColor="hsl(var(--primary) / 0)" />
            </linearGradient>
          </defs>
          {[120, 220, 320, 420, 520].map((y, i) => (
            <motion.path
              key={y}
              d={`M -50 ${y} Q 300 ${y - 40}, 600 ${y} T 1250 ${y}`}
              fill="none"
              stroke="url(#flowStroke)"
              strokeWidth={1.25}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                duration: 4,
                delay: i * 0.4,
                repeat: Infinity,
                repeatType: "loop",
                ease: "easeInOut",
              }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background" />
      </div>

      <div className="container relative mx-auto px-6 pt-20 pb-24 md:pt-28 md:pb-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-background/60 backdrop-blur px-4 py-1.5 text-xs font-medium text-primary mb-6"
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>For EV fleet operators · Earn up to €2,400 per vehicle/year</span>
          </motion.div>
          <h1 className="text-5xl md:text-6xl xl:text-7xl font-bold tracking-tight leading-[1.05] border-[#3a639c]">
            Your fleet,
            <br />
            <span className="bg-[image:var(--gradient-hero)] bg-clip-text text-transparent">
              our responsibility.
            </span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
            GreenFlow is the B2B marketplace where EV fleet operators sell idle battery capacity
            to grid operators and utilities. List once. Get paid every time your batteries help balance the grid.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            {isAuthenticated ? (
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 h-14 px-8 text-base shadow-[var(--shadow-glow)]">
                <Link to={user?.role === "grid" ? "/grid" : "/dashboard"}>
                  Open your console <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 h-14 px-8 text-base shadow-[var(--shadow-glow)]">
                <Link to="/get-started">
                  Get started <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
            <Button asChild size="lg" variant="outline" className="h-14 px-8 text-base border-foreground/20 bg-background/60 backdrop-blur">
              <a href="#listings">Browse live listings</a>
            </Button>
          </div>

          <div className="mt-14 grid grid-cols-3 gap-6 max-w-xl">
            {[
              { v: "1.4M+", l: "Idle EVs in Germany" },
              { v: "22 hrs", l: "Parked daily" },
              { v: "€2,400", l: "Avg. yield / vehicle / yr" },
            ].map((s, i) => (
              <motion.div
                key={s.l}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.12, duration: 0.5 }}
              >
                <div className="text-3xl md:text-4xl font-bold text-foreground">{s.v}</div>
                <div className="text-xs md:text-sm text-muted-foreground mt-1">{s.l}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}