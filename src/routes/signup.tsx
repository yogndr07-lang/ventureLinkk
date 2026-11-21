import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/vl/auth-layout";
import { FilterSelect } from "@/components/vl/filter-select";
import { TagInput } from "@/components/vl/tag-input";
import { store, useCurrentUser } from "@/lib/store";
import { INDUSTRIES, ROLES, type Role } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Sign up — VentureLink" },
      { name: "description", content: "Create your VentureLink profile and start meeting potential co-founders today." },
      { property: "og:title", content: "Sign up — VentureLink" },
      { property: "og:description", content: "Create your profile and start meeting potential co-founders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Signup,
});

const SKILL_SUGGESTIONS = ["React", "Python", "Product Design", "Sales", "Fundraising", "Marketing", "Machine Learning", "Operations"];

function Signup() {
  const navigate = useNavigate();
  const me = useCurrentUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [skills, setSkills] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (me) navigate({ to: "/dashboard", replace: true });
  }, [me, navigate]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!role) return setError("Pick your professional role.");
    if (skills.length === 0) return setError("Add at least one skill.");
    if (interests.length === 0) return setError("Pick at least one interest.");
    const err = store.signup({ name, email, password, role, skills, location, interests });
    if (err) setError(err);
  };

  return (
    <AuthLayout title="Create your profile" subtitle="Two minutes now, the right co-founder later.">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} className="h-11 rounded-xl" placeholder="Ada Lovelace" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Input id="location" required value={location} onChange={(e) => setLocation(e.target.value)} className="h-11 rounded-xl" placeholder="City, Country" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl" placeholder="you@startup.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 rounded-xl" placeholder="At least 6 characters" />
        </div>
        <FilterSelect label="Professional role" value={role} onChange={(v) => setRole(v as Role | "")} options={ROLES} allLabel="Select your role" />
        <div className="space-y-1.5">
          <Label htmlFor="skills">Skills</Label>
          <TagInput id="skills" value={skills} onChange={setSkills} placeholder="Type a skill and press Enter" suggestions={SKILL_SUGGESTIONS} />
        </div>
        <div className="space-y-2">
          <Label>Interests</Label>
          <div className="flex flex-wrap gap-1.5">
            {INDUSTRIES.map((i) => {
              const on = interests.includes(i);
              return (
                <button
                  type="button"
                  key={i}
                  onClick={() => setInterests(on ? interests.filter((x) => x !== i) : [...interests, i])}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs transition",
                    on ? "border-primary bg-primary/20 text-foreground" : "border-border text-muted-foreground hover:border-primary/40",
                  )}
                >
                  {i}
                </button>
              );
            })}
          </div>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" variant="hero" size="lg" className="w-full">Create account</Button>
      </form>
      <p className="mt-6 text-center text-xs text-muted-foreground">Demo mode: your account is saved only in this browser.</p>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Already have an account? <Link to="/login" className="font-medium text-primary-glow hover:underline">Log in</Link>
      </p>
    </AuthLayout>
  );
}
