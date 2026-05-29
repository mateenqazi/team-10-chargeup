import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { LogOut, UserCircle2, LayoutDashboard, Zap, Moon, Sun } from "lucide-react";

export function SiteHeader() {
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const ThemeToggle = (
    <Button size="icon" variant="ghost" onClick={toggle} aria-label="Toggle theme" className="h-9 w-9">
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto flex h-16 items-center justify-between px-6">
        <Logo />
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <a href="/#listings" className="hover:text-foreground transition">Listings</a>
          <a href="/#about" className="hover:text-foreground transition">About</a>
          <a href="/#how" className="hover:text-foreground transition">How it works</a>
          <a href="/#contact" className="hover:text-foreground transition">Contact</a>
        </nav>
        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            {ThemeToggle}
            {user?.role === "fleet" ? (
              <Button asChild size="sm" variant="ghost" className="hidden sm:inline-flex">
                <Link to="/dashboard"><LayoutDashboard className="h-4 w-4 mr-1.5" /> Dashboard</Link>
              </Button>
            ) : (
              <Button asChild size="sm" variant="ghost" className="hidden sm:inline-flex">
                <Link to="/grid"><Zap className="h-4 w-4 mr-1.5" /> Grid console</Link>
              </Button>
            )}
            <span className="hidden sm:inline-flex items-center gap-2 text-sm text-muted-foreground">
              <UserCircle2 className="h-4 w-4 text-primary" />
              <span>{user?.name}</span>
            </span>
            <Button size="sm" variant="outline" onClick={logout}>
              <LogOut className="h-4 w-4 mr-1.5" /> Sign out
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {ThemeToggle}
            <Button asChild size="sm" variant="ghost">
              <Link to="/login" search={{ mode: "login", redirect: "/", role: "fleet" }}>Sign in</Link>
            </Button>
            <Button asChild size="sm" className="bg-primary hover:bg-primary/90 shadow-[var(--shadow-glow)]">
              <Link to="/get-started">Get started</Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}