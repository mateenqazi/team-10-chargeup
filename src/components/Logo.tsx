import { Link } from "@tanstack/react-router";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 group">
      <div className="h-9 w-9 rounded-xl bg-[image:var(--gradient-hero)] shadow-[var(--shadow-glow)] flex items-center justify-center group-hover:scale-105 transition-transform">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-primary-foreground" fill="currentColor">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      </div>
      <span className="font-bold text-lg tracking-tight text-foreground">
        Green<span className="text-primary">Flow</span>
      </span>
    </Link>
  );
}