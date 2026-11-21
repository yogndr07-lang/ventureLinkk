import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Handshake, Lightbulb, Search, Sparkles, UserRoundPen } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PersonCard } from "@/components/vl/person-card";
import { SiteFooter } from "@/components/vl/site-footer";
import { SiteNav } from "@/components/vl/site-nav";
import { UserAvatar } from "@/components/vl/user-avatar";
import { DEMO_PROFILES, PLATFORM_STATS } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VentureLink — Great ideas need great people" },
      {
        name: "description",
        content:
          "Meet founders, engineers and designers who share your vision. Find a co-founder, share startup ideas and build together on VentureLink.",
      },
      { property: "og:title", content: "VentureLink — Great ideas need great people" },
      { property: "og:description", content: "Don't just network. Find your next co-founder." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const STEPS = [
  { icon: UserRoundPen, title: "Build your profile", text: "Share your skills, what you're looking for and what you bring to the table." },
  { icon: Search, title: "Discover builders", text: "Filter by skills, industry, location and experience to find people who complete you." },
  { icon: Handshake, title: "Connect & chat", text: "Send a request, get accepted, and start a conversation that could become a company." },
  { icon: Lightbulb, title: "Build together", text: "Post your idea or join one. Find collaborators who are as excited as you are." },
];

function Landing() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const featured = DEMO_PROFILES.filter((p) => p.lookingForCofounder).slice(0, 4);
  const [a, b, c] = [DEMO_PROFILES[1]!, DEMO_PROFILES[0]!, DEMO_PROFILES[2]!];

  return (
    <div className="min-h-screen">
      <SiteNav />
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-hero-glow" />
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-16 md:pt-24 lg:grid-cols-[1.15fr_1fr]">
          <div className="animate-rise">
            <Badge variant="skill" className="gap-1.5 rounded-full px-3 py-1">
              <Sparkles className="size-3.5" /> Don't just network. Find your next co-founder.
            </Badge>
            <h1 className="mt-6 text-5xl font-extrabold leading-[1.02] md:text-7xl">
              Great Ideas Need <span className="text-gradient">Great People.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              VentureLink connects aspiring entrepreneurs, founders, developers and designers so you can find a co-founder, meet
              like-minded builders and turn ideas into companies.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate({ to: "/cofounders", search: q.trim() ? { q: q.trim() } : {} });
              }}
              className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-border bg-surface/80 p-2 shadow-card backdrop-blur sm:flex-row"
            >
              <label className="flex flex-1 items-center gap-2 px-3">
                <Search className="size-4 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Try “React”, “Fintech” or “Bengaluru”"
                  className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  aria-label="Search founders"
                />
              </label>
              <Button type="submit" variant="glass" size="lg">Search</Button>
              <Button asChild variant="hero" size="lg">
                <Link to="/signup">Get Started <ArrowRight /></Link>
              </Button>
            </form>
            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-3">
                {DEMO_PROFILES.slice(3, 8).map((p) => (
                  <UserAvatar key={p.id} name={p.name} src={p.avatar} className="size-9 ring-background" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">2,300+ builders</span> joined this week
              </p>
            </div>
          </div>

          {/* Match visual */}
          <div className="relative mx-auto h-[440px] w-full max-w-md">
            <div className="surface-card absolute left-0 top-0 w-64 p-4 animate-float">
              <div className="flex items-center gap-3">
                <UserAvatar name={a.name} src={a.avatar} className="size-11" />
                <div>
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-xs text-muted-foreground">{a.role}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {a.skills.slice(0, 3).map((s) => <Badge key={s} variant="skill">{s}</Badge>)}
              </div>
            </div>
            <div className="surface-card absolute right-0 top-[196px] w-64 p-4 animate-float [animation-delay:1.5s]">
              <div className="flex items-center gap-3">
                <UserAvatar name={b.name} src={b.avatar} className="size-11" />
                <div>
                  <p className="font-semibold">{b.name}</p>
                  <p className="text-xs text-muted-foreground">{b.role}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {b.skills.slice(0, 3).map((s) => <Badge key={s} variant="skill">{s}</Badge>)}
              </div>
            </div>
            <div className="absolute left-1/2 top-[150px] z-10 grid -translate-x-1/2 place-items-center">
              <div className="rounded-full bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-glow">
                94% match
              </div>
            </div>
            <div className="surface-card absolute bottom-0 left-6 w-72 p-4 animate-float [animation-delay:3s]">
              <p className="text-xs text-muted-foreground">New message</p>
              <div className="mt-2 flex items-start gap-3">
                <UserAvatar name={c.name} src={c.avatar} className="size-9" />
                <p className="text-sm">“Loved your idea — want to grab a call Friday?”</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border/60 bg-surface/50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 py-12 md:grid-cols-4">
          {PLATFORM_STATS.map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-display text-3xl font-bold text-gradient md:text-4xl">{s.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-5 py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-glow">How it works</p>
          <h2 className="mt-3 text-4xl font-bold md:text-5xl">From idea to team in four steps.</h2>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="surface-card p-6">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary-glow">
                  <s.icon className="size-5" />
                </span>
                <span className="font-display text-4xl font-bold text-foreground/10">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-5 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-glow">Featured founders</p>
            <h2 className="mt-3 text-4xl font-bold">Looking for a co-founder right now</h2>
          </div>
          <Button asChild variant="glass">
            <Link to="/cofounders">Browse everyone <ArrowRight /></Link>
          </Button>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => <PersonCard key={p.id} person={p} compact />)}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-24">
        <div className="relative overflow-hidden rounded-3xl border border-primary/30 p-10 text-center md:p-16">
          <div className="pointer-events-none absolute inset-0 bg-hero-glow" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-4xl font-bold md:text-5xl">Your co-founder is already here.</h2>
            <p className="mx-auto mt-4 max-w-lg text-muted-foreground">Create your profile in under two minutes and get matched today.</p>
            <Button asChild variant="hero" size="xl" className="mt-8">
              <Link to="/signup">Create your profile <ArrowRight /></Link>
            </Button>
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
