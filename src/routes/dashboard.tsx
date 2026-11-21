import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Lightbulb, MessageCircle, Sparkles, Users, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AppShell } from "@/components/vl/app-shell";
import { PersonCard } from "@/components/vl/person-card";
import { UserAvatar } from "@/components/vl/user-avatar";
import { connectionsOf, findPerson, matchScore, profileCompleteness, relationStatus } from "@/lib/actions";
import { store, useAppState, useCurrentUser, usePeople } from "@/lib/store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — VentureLink" },
      { name: "description", content: "Your recommended connections, co-founder matches and recent activity." },
      { property: "og:title", content: "Dashboard — VentureLink" },
      { property: "og:description", content: "Your recommended connections and recent activity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <Dashboard />
    </AppShell>
  ),
});

function Dashboard() {
  const s = useAppState();
  const me = useCurrentUser()!;
  const people = usePeople();
  const { accepted, incoming, outgoing } = connectionsOf(s, me.id);
  const others = useMemo(() => people.filter((p) => p.id !== me.id), [people, me.id]);
  const recommended = useMemo(
    () =>
      others
        .filter((p) => relationStatus(s, me.id, p.id) === "none")
        .map((p) => ({ p, score: matchScore(me, p) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((x) => x.p),
    [others, s, me],
  );
  const seeking = others.filter((p) => p.lookingForCofounder).slice(0, 5);
  const myIdeas = s.ideas.filter((i) => i.authorId === me.id);
  const interestCount = myIdeas.reduce((n, i) => n + i.interested.length, 0);
  const activity = s.activities.filter((a) => (!a.forUser || a.forUser === me.id) && a.actorId !== me.id).slice(0, 7);
  const completeness = profileCompleteness(me);
  const firstName = me.name.split(" ")[0];

  const stats = [
    { label: "Connections", value: accepted.length, icon: Users, to: "/connections" as const },
    { label: "Pending requests", value: incoming.length + outgoing.length, icon: Sparkles, to: "/connections" as const },
    { label: "Interest in your ideas", value: interestCount, icon: Lightbulb, to: "/ideas" as const },
    { label: "Conversations", value: new Set(s.messages.filter((m) => m.from === me.id || m.to === me.id).map((m) => (m.from === me.id ? m.to : m.from))).size, icon: MessageCircle, to: "/messages" as const },
  ];

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl border border-border p-8 animate-rise">
        <div className="pointer-events-none absolute inset-0 bg-hero-glow" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-sm text-muted-foreground">Welcome back,</p>
            <h1 className="mt-1 text-4xl font-bold">Hey {firstName} 👋</h1>
            <p className="mt-2 max-w-lg text-muted-foreground">
              {incoming.length > 0
                ? `You have ${incoming.length} new connection ${incoming.length === 1 ? "request" : "requests"} waiting.`
                : "Here are builders we think you'd click with today."}
            </p>
          </div>
          {completeness < 100 && (
            <div className="w-full max-w-xs rounded-2xl border border-border bg-background/60 p-4 backdrop-blur">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Profile strength</span>
                <span className="text-primary-glow">{completeness}%</span>
              </div>
              <Progress value={completeness} className="mt-2 h-2" />
              <Button asChild variant="link" size="sm" className="mt-1 h-auto px-0">
                <Link to="/profile">Complete your profile <ArrowRight /></Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((st) => (
          <Link key={st.label} to={st.to} className="surface-card p-5 transition hover:border-primary/40">
            <st.icon className="size-5 text-primary-glow" />
            <p className="mt-3 font-display text-3xl font-bold">{st.value}</p>
            <p className="text-sm text-muted-foreground">{st.label}</p>
          </Link>
        ))}
      </section>

      {incoming.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Requests for you</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {incoming.map((c) => {
              const p = findPerson(s, c.from);
              if (!p) return null;
              return (
                <div key={c.id} className="surface-card flex items-center gap-4 p-4">
                  <UserAvatar name={p.name} src={p.avatar} className="size-12" />
                  <div className="min-w-0 flex-1">
                    <Link to="/people/$id" params={{ id: p.id }} className="font-medium hover:text-primary-glow">{p.name}</Link>
                    <p className="truncate text-sm text-muted-foreground">{c.note ?? p.headline}</p>
                  </div>
                  <Button size="icon" variant="glass" aria-label="Decline" onClick={() => store.respond(c.id, false)}><X /></Button>
                  <Button size="icon" variant="hero" aria-label="Accept" onClick={() => store.respond(c.id, true)}><Check /></Button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Recommended for you</h2>
          <Button asChild variant="ghost" size="sm"><Link to="/cofounders">See all <ArrowRight /></Link></Button>
        </div>
        {recommended.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {recommended.map((p) => <PersonCard key={p.id} person={p} />)}
          </div>
        ) : (
          <div className="surface-card p-8 text-center text-sm text-muted-foreground">You've connected with everyone we'd recommend. Nice!</div>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 text-xl font-semibold">Looking for a co-founder</h2>
          <ul className="surface-card divide-y divide-border">
            {seeking.map((p) => (
              <li key={p.id} className="flex items-center gap-3 p-4">
                <UserAvatar name={p.name} src={p.avatar} />
                <div className="min-w-0 flex-1">
                  <Link to="/people/$id" params={{ id: p.id }} className="font-medium hover:text-primary-glow">{p.name}</Link>
                  <p className="truncate text-xs text-muted-foreground">Needs: {p.lookingFor}</p>
                </div>
                <Button asChild size="sm" variant="glass"><Link to="/people/$id" params={{ id: p.id }}>View</Link></Button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-xl font-semibold">Recent activity</h2>
          <ul className="surface-card divide-y divide-border">
            {activity.map((a) => {
              const p = findPerson(s, a.actorId);
              return (
                <li key={a.id} className="flex items-start gap-3 p-4">
                  <UserAvatar name={p?.name ?? "?"} src={p?.avatar} className="size-8 text-xs" />
                  <div className="text-sm">
                    <span className="font-medium">{p?.name}</span> <span className="text-muted-foreground">{a.text}</span>
                    <p className="mt-0.5 text-xs text-muted-foreground">{formatDistanceToNow(a.createdAt, { addSuffix: true })}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}
