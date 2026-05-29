import { useMemo } from "react";

const PALETTES = [
  ["oklch(0.72 0.18 145)", "oklch(0.55 0.22 155)"],
  ["oklch(0.75 0.17 175)", "oklch(0.5 0.2 200)"],
  ["oklch(0.78 0.16 95)", "oklch(0.55 0.22 130)"],
  ["oklch(0.7 0.2 25)", "oklch(0.55 0.22 60)"],
  ["oklch(0.72 0.18 280)", "oklch(0.5 0.24 310)"],
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function SellerLogo({
  name,
  size = 56,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const { initials, palette } = useMemo(() => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const init = (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "");
    const p = PALETTES[hash(name) % PALETTES.length];
    return { initials: init.toUpperCase().slice(0, 2), palette: p };
  }, [name]);

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-2xl shadow-[var(--shadow-glow)] overflow-hidden shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${palette[0]}, ${palette[1]})`,
      }}
      aria-hidden
    >
      <svg
        className="absolute inset-0 opacity-30"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <path
          d="M0 70 Q25 50 50 65 T100 60 L100 100 L0 100 Z"
          fill="white"
          fillOpacity="0.25"
        />
        <path
          d="M0 80 Q30 65 55 78 T100 72 L100 100 L0 100 Z"
          fill="white"
          fillOpacity="0.2"
        />
      </svg>
      <span
        className="relative font-bold text-white tracking-tight"
        style={{ fontSize: size * 0.38 }}
      >
        {initials}
      </span>
    </div>
  );
}
