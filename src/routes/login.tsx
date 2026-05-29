import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useAuth, TEST_CREDENTIALS, type Role } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";
import { ArrowLeft, KeyRound } from "lucide-react";
import { AnimatedBackground } from "@/components/AnimatedBackground";

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>) => ({
    mode: (s.mode as "login" | "signup") || "login",
    redirect: (s.redirect as string) || "/",
    role: (s.role as Role) || "fleet",
  }),
  head: () => ({
    meta: [
      { title: "Sign in — GreenFlow" },
      { name: "description", content: "Sign in to GreenFlow to manage your fleet or grid operations." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { mode, redirect, role } = useSearch({ from: "/login" });
  const navigate = useNavigate();
  const { login, signup } = useAuth();
  const [isSignup, setIsSignup] = useState(mode === "signup");
  const defaultCreds = role === "grid" ? TEST_CREDENTIALS.grid : TEST_CREDENTIALS.fleet;
  const [email, setEmail] = useState(defaultCreds.email);
  const [password, setPassword] = useState(defaultCreds.password);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      let u;
      if (isSignup) {
        u = await signup(email, password, name, role);
        toast.success("Account created. Welcome to GreenFlow.");
      } else {
        u = await login(email, password);
        toast.success("Signed in.");
      }
      const fallback = u.role === "grid" ? "/grid" : "/dashboard";
      navigate({ to: redirect && redirect !== "/" ? redirect : fallback });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const roleLabel = role === "grid" ? "Grid / Utility operator" : "Fleet operator";

  return (
    <div className="relative min-h-screen bg-[image:var(--gradient-soft)] flex flex-col">
      <AnimatedBackground variant="key" />
      <header className="container mx-auto px-6 py-6 flex items-center justify-between">
        <Logo />
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> <span>Back to site</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <Card className="w-full max-w-md p-8 border-border/60 shadow-[var(--shadow-glow)]">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-medium text-primary mb-3">
              {roleLabel}
            </div>
            <h1 className="text-2xl font-bold">
              {isSignup ? `Create your ${role} account` : "Sign in to GreenFlow"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {isSignup
                ? role === "grid"
                  ? "Access the fleet marketplace and dispatch regulator."
                  : "Book your installation appointment and start earning."
                : "Access your dashboard."}
            </p>
          </div>

          <div className="mb-5 rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs text-foreground/80 flex gap-2">
            <KeyRound className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-primary">Test credentials</div>
              <div className="font-mono mt-0.5">Fleet: {TEST_CREDENTIALS.fleet.email}</div>
              <div className="font-mono">Grid: {TEST_CREDENTIALS.grid.email}</div>
              <div className="font-mono">Password: demo1234</div>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {isSignup && (
              <div className="space-y-1.5">
                <Label htmlFor="name">Company / Operator name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={role === "grid" ? "Stadtwerke Berlin" : "Acme Fleet GmbH"} />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Work email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Button type="submit" disabled={busy} className="w-full bg-primary hover:bg-primary/90 h-11">
              {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
            </Button>
          </form>

          <p className="text-sm text-center text-muted-foreground mt-6">
            {isSignup ? "Already have an account? " : "New to GreenFlow? "}
            <button
              type="button"
              onClick={() => setIsSignup((v) => !v)}
              className="text-primary font-medium hover:underline"
            >
              {isSignup ? "Sign in" : "Create one"}
            </button>
          </p>
          <p className="text-xs text-center text-muted-foreground mt-3">
            <Link to="/get-started" className="hover:text-foreground underline">
              Change role
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
}