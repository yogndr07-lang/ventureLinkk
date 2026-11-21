import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/vl/auth-layout";
import { enterDemo } from "@/lib/demo";
import { store, useCurrentUser } from "@/lib/store";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — VentureLink" },
      { name: "description", content: "Log in to VentureLink to see your matches, connections and messages." },
      { property: "og:title", content: "Log in — VentureLink" },
      { property: "og:description", content: "Log in to see your matches, connections and messages." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const me = useCurrentUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (me) navigate({ to: "/dashboard", replace: true });
  }, [me, navigate]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err = store.login(email, password);
    if (err) setError(err);
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to pick up where you left off.">
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl" placeholder="you@startup.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 rounded-xl" placeholder="••••••••" />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" variant="hero" size="lg" className="w-full">Log in</Button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
      </div>
      <Button variant="glass" size="lg" className="w-full" onClick={enterDemo}>
        Explore with a demo account
      </Button>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        New to VentureLink? <Link to="/signup" className="font-medium text-primary-glow hover:underline">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
