import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader, Shell } from "@/components/vl/app-shell";
import { IdeaCard } from "@/components/vl/idea-card";
import { PersonCard } from "@/components/vl/person-card";
import { UserAvatar } from "@/components/vl/user-avatar";
import { findPerson } from "@/lib/actions";
import { useAppState, usePeople } from "@/lib/store";
import { INDUSTRIES, ROLES } from "@/lib/types";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explore — VentureLink" },
      { name: "description", content: "Trending industries, newest builders and hot startup ideas on VentureLink." },
      { property: "og:title", content: "Explore — VentureLink" },
      { property: "og:description", content: "Trending industries, newest builders and hot startup ideas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Explore,
});

function Explore() {
  const s = useAppState();
  const people = usePeople();
  const others = people.filter((p) => p.id !== s.sessionUserId);
  const industryCounts = useMemo(
    () => INDUSTRIES.map((ind) => ({ ind, n: people.filter((p) => p.industry === ind || p.interests.includes(ind)).length })).sort((a, b) => b.n - a.n),
    [people],
  );
  const hotIdeas = [...s.ideas].sort((a, b) => b.interested.length - a.interested.length).slice(0, 3);
  const newest = [...others].sort((a, b) => b.joinedAt - a.joinedAt).slice(0, 3);
  const feed = s.activities.filter((a) => !a.forUser).slice(0, 6);

  return (
    <Shell>
      <PageHeader title="Explore" subtitle="See what's moving across the VentureLink community." />
      <section>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold"><TrendingUp className="size-5 text-primary-glow" /> Trending industries</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {industryCounts.map(({ ind, n }) => (
            <Link key={ind} to="/cofounders" search={{ industry: ind }} className="surface-card group p-4 transition hover:border-primary/50">
              <p className="font-display font-semibold group-hover:text-primary-glow">{ind}</p>
              <p className="mt-1 text-xs text-muted-foreground">{n} builders</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-10">
        <h2 className="mb-4 text-lg font-semibold">Browse by role</h2>
        <div className="flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <Link key={r} to="/cofounders" search={{ role: r }} className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition hover:border-primary/50 hover:text-foreground">
              {r}
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Hot ideas</h2>
          <Button asChild variant="ghost" size="sm"><Link to="/ideas">All ideas <ArrowRight /></Link></Button>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {hotIdeas.map((i) => <IdeaCard key={i.id} idea={i} />)}
        </div>
      </section>
      <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <h2 className="mb-4 text-lg font-semibold">New on VentureLink</h2>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {newest.map((p) => <PersonCard key={p.id} person={p} compact />)}
          </div>
        </div>
        <div>
          <h2 className="mb-4 text-lg font-semibold">Community pulse</h2>
          <ul className="surface-card divide-y divide-border">
            {feed.map((a) => {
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
    </Shell>
  );
}
