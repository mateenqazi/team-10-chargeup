import { motion } from "framer-motion";

type Variant =
  | "energy"
  | "battery"
  | "meter"
  | "grid"
  | "fleet"
  | "marketplace"
  | "compass"
  | "key";

interface Props {
  variant: Variant;
  className?: string;
}

/**
 * Decorative, topic-aware animated background.
 * - Fixed full-viewport layer behind page content
 * - pointer-events-none so it never blocks UI
 * - Uses currentColor of `text-primary` for theme consistency
 */
export function AnimatedBackground({ variant, className = "" }: Props) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden text-primary ${className}`}
    >
      {variant === "energy" && <EnergyFlow />}
      {variant === "battery" && <BatteryPulse />}
      {variant === "meter" && <MeterSignal />}
      {variant === "grid" && <GridDispatch />}
      {variant === "fleet" && <FleetTrails />}
      {variant === "marketplace" && <MarketplaceCards />}
      {variant === "compass" && <CompassSplit />}
      {variant === "key" && <KeyParticles />}
    </div>
  );
}

/* ---------- Energy: flowing sine waves (home) ---------- */
function EnergyFlow() {
  return (
    <svg className="absolute inset-0 h-full w-full opacity-[0.09]" viewBox="0 0 1200 800" preserveAspectRatio="none">
      {[0, 1, 2, 3].map((i) => (
        <motion.path
          key={i}
          d={`M -100 ${200 + i * 140} Q 300 ${100 + i * 140} 600 ${200 + i * 140} T 1300 ${200 + i * 140}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 1, 1], opacity: [0, 0.45, 0.15] }}
          transition={{ duration: 6 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 }}
        />
      ))}
      {Array.from({ length: 14 }).map((_, i) => (
        <motion.circle
          key={`p${i}`}
          r="2.2"
          fill="currentColor"
          initial={{ cx: -20, cy: 150 + (i % 4) * 140, opacity: 0 }}
          animate={{ cx: [-20, 1220], opacity: [0, 0.7, 0] }}
          transition={{ duration: 5 + (i % 5), repeat: Infinity, delay: i * 0.4, ease: "linear" }}
        />
      ))}
    </svg>
  );
}

/* ---------- Battery: pulsing cells + slow SoH decay (assessment) ---------- */
function BatteryPulse() {
  const cells = Array.from({ length: 6 });
  return (
    <div className="absolute inset-0">
      <svg className="absolute inset-0 h-full w-full opacity-[0.15]" viewBox="0 0 1200 800" preserveAspectRatio="none">
        <motion.path
          d="M 0 600 Q 300 580 600 540 T 1200 420"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="6 8"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 4, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
        />
      </svg>
      <div className="absolute right-[6%] top-[18%] flex gap-3 opacity-[0.18]">
        {cells.map((_, i) => (
          <motion.div
            key={i}
            className="h-24 w-6 rounded-md border-2 border-current"
            initial={{ opacity: 0.3 }}
            animate={{ opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.25 }}
          >
            <motion.div
              className="mt-auto h-full w-full origin-bottom rounded bg-current"
              animate={{ scaleY: [0.4, 0.95, 0.5] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.25 }}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Meter: concentric signal rings (smart-meters) ---------- */
function MeterSignal() {
  return (
    <div className="absolute inset-0">
      {[0, 1].map((origin) => (
        <div
          key={origin}
          className="absolute"
          style={{
            top: origin === 0 ? "22%" : "68%",
            left: origin === 0 ? "18%" : "78%",
          }}
        >
          {[0, 1, 2, 3].map((r) => (
            <motion.div
              key={r}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-current"
              initial={{ width: 20, height: 20, opacity: 0.5 }}
              animate={{ width: [20, 360], height: [20, 360], opacity: [0.45, 0] }}
              transition={{ duration: 4, repeat: Infinity, delay: r * 1 + origin * 0.5, ease: "easeOut" }}
            />
          ))}
          <div className="h-3 w-3 rounded-full bg-current opacity-60" />
        </div>
      ))}
    </div>
  );
}

/* ---------- Grid: animated grid + traveling dispatch packets ---------- */
function GridDispatch() {
  return (
    <svg className="absolute inset-0 h-full w-full opacity-[0.16]" viewBox="0 0 1200 800" preserveAspectRatio="none">
      <defs>
        <pattern id="gridP" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#gridP)" />
      {Array.from({ length: 8 }).map((_, i) => {
        const y = 80 + i * 90;
        return (
          <motion.circle
            key={i}
            r="4"
            fill="currentColor"
            initial={{ cx: -20, cy: y }}
            animate={{ cx: [-20, 1220] }}
            transition={{ duration: 6 + (i % 4), repeat: Infinity, delay: i * 0.6, ease: "linear" }}
          />
        );
      })}
    </svg>
  );
}

/* ---------- Fleet: moving vehicle dots along lanes ---------- */
function FleetTrails() {
  return (
    <svg className="absolute inset-0 h-full w-full opacity-[0.15]" viewBox="0 0 1200 800" preserveAspectRatio="none">
      {[140, 290, 440, 590, 720].map((y, i) => (
        <g key={i}>
          <line x1="0" y1={y} x2="1200" y2={y} stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 10" />
          {Array.from({ length: 3 }).map((_, k) => (
            <motion.rect
              key={k}
              width="18"
              height="8"
              rx="2"
              fill="currentColor"
              initial={{ x: -40, y: y - 4 }}
              animate={{ x: [-40, 1240] }}
              transition={{ duration: 9 + i, repeat: Infinity, delay: k * 3 + i * 0.4, ease: "linear" }}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

/* ---------- Marketplace: floating cards (listings) ---------- */
function MarketplaceCards() {
  const cards = [
    { x: "8%", y: "18%", w: 120, h: 70, d: 0 },
    { x: "72%", y: "12%", w: 150, h: 90, d: 0.6 },
    { x: "20%", y: "62%", w: 170, h: 100, d: 1.2 },
    { x: "62%", y: "58%", w: 130, h: 80, d: 1.8 },
    { x: "44%", y: "30%", w: 110, h: 64, d: 2.4 },
  ];
  return (
    <div className="absolute inset-0">
      {cards.map((c, i) => (
        <motion.div
          key={i}
          className="absolute rounded-xl border border-current bg-current/5 opacity-[0.18]"
          style={{ left: c.x, top: c.y, width: c.w, height: c.h }}
          animate={{ y: [0, -14, 0], opacity: [0.12, 0.22, 0.12] }}
          transition={{ duration: 6, repeat: Infinity, delay: c.d, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

/* ---------- Compass: two-path split (get-started) ---------- */
function CompassSplit() {
  return (
    <svg className="absolute inset-0 h-full w-full opacity-[0.18]" viewBox="0 0 1200 800" preserveAspectRatio="none">
      <motion.path
        d="M 600 800 Q 600 500 200 200"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
      />
      <motion.path
        d="M 600 800 Q 600 500 1000 200"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 3, repeat: Infinity, repeatType: "reverse", delay: 0.5 }}
      />
      {[0, 1].map((s) => (
        <motion.circle
          key={s}
          r="5"
          fill="currentColor"
          initial={{ cx: 600, cy: 800 }}
          animate={{
            cx: s === 0 ? [600, 200] : [600, 1000],
            cy: [800, 200],
          }}
          transition={{ duration: 4, repeat: Infinity, delay: s * 0.6, ease: "easeInOut" }}
        />
      ))}
    </svg>
  );
}

/* ---------- Key: subtle drifting particles (login) ---------- */
function KeyParticles() {
  return (
    <div className="absolute inset-0">
      {Array.from({ length: 30 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute h-1 w-1 rounded-full bg-current opacity-40"
          style={{ left: `${(i * 53) % 100}%`, top: `${(i * 37) % 100}%` }}
          animate={{ y: [0, -30, 0], opacity: [0.2, 0.8, 0.2] }}
          transition={{ duration: 4 + (i % 5), repeat: Infinity, delay: (i % 7) * 0.4 }}
        />
      ))}
    </div>
  );
}