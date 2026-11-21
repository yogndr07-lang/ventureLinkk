import { createFileRoute } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PageHeader, Shell } from "@/components/vl/app-shell";
import { FilterSelect } from "@/components/vl/filter-select";
import { PersonCard } from "@/components/vl/person-card";
import { EMPTY_PEOPLE_FILTERS, filterPeople, type PeopleFilters } from "@/lib/filters";
import { useAppState, usePeople } from "@/lib/store";
import { EXPERIENCE_BUCKETS, INDUSTRIES, ROLES } from "@/lib/types";
import { cn } from "@/lib/utils";

type CofounderSearch = { q?: string; industry?: string; role?: string };

export const Route = createFileRoute("/cofounders")({
  validateSearch: (s: Record<string, unknown>): CofounderSearch => {
    const out: CofounderSearch = {};
    if (typeof s["q"] === "string" && s["q"]) out.q = s["q"];
    if (typeof s["industry"] === "string" && s["industry"]) out.industry = s["industry"];
    if (typeof s["role"] === "string" && s["role"]) out.role = s["role"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Find a Co-Founder — VentureLink" },
      { name: "description", content: "Search founders, engineers, designers and operators by skills, industry, location and experience." },
      { property: "og:title", content: "Find a Co-Founder — VentureLink" },
      { property: "og:description", content: "Search builders by skills, industry, location and experience." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Cofounders,
});

function Cofounders() {
  const search = Route.useSearch();
  const people = usePeople();
  const s = useAppState();
  const [f, setF] = useState<PeopleFilters>({
    ...EMPTY_PEOPLE_FILTERS,
    q: search.q ?? "",
    industry: search.industry ?? "",
    role: search.role ?? "",
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setF((prev) => ({ ...prev, q: search.q ?? "", industry: search.industry ?? "", role: search.role ?? "" }));
  }, [search.q, search.industry, search.role]);

  const others = useMemo(() => people.filter((p) => p.id !== s.sessionUserId), [people, s.sessionUserId]);
  const allSkills = useMemo(() => {
    const counts = new Map<string, number>();
    others.forEach((p) => p.skills.forEach((sk) => counts.set(sk, (counts.get(sk) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k).slice(0, 18);
  }, [others]);
  const results = useMemo(() => filterPeople(others, f), [others, f]);
  const set = <K extends keyof PeopleFilters>(k: K, v: PeopleFilters[K]) => setF((p) => ({ ...p, [k]: v }));
  const activeCount =
    f.skills.length + [f.industry, f.location, f.experience, f.role].filter(Boolean).length + (f.cofounderOnly ? 1 : 0);

  return (
    <Shell>
      <PageHeader title="Find a Co-Founder" subtitle="Search founders and professionals by what they're great at and what they're looking for." />
      <div className="mb-6 flex gap-2">
        <label className="flex h-12 flex-1 items-center gap-2 rounded-xl border border-input bg-surface px-4 focus-within:ring-2 focus-within:ring-ring/60">
          <Search className="size-4 text-muted-foreground" />
          <input
            value={f.q}
            onChange={(e) => set("q", e.target.value)}
            placeholder="Search by name, skill, idea or city…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            aria-label="Search people"
          />
        </label>
        <Button variant="glass" size="lg" className="lg:hidden" onClick={() => setShowFilters((v) => !v)}>
          <SlidersHorizontal /> {activeCount > 0 && activeCount}
        </Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className={cn("surface-card h-fit space-y-5 p-5 lg:sticky lg:top-6 lg:block", !showFilters && "hidden")}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Filters</h2>
            {activeCount > 0 && (
              <button className="text-xs text-primary-glow hover:underline" onClick={() => setF({ ...EMPTY_PEOPLE_FILTERS, q: f.q })}>
                Clear all
              </button>
            )}
          </div>
          <FilterSelect label="Professional role" value={f.role} onChange={(v) => set("role", v)} options={ROLES} />
          <FilterSelect label="Industry" value={f.industry} onChange={(v) => set("industry", v)} options={INDUSTRIES} />
          <FilterSelect
            label="Experience"
            value={f.experience}
            onChange={(v) => set("experience", v)}
            options={EXPERIENCE_BUCKETS.map((b) => ({ value: b.id, label: b.label }))}
          />
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Location</p>
            <Input value={f.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. India, Remote" className="h-10 rounded-xl" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {allSkills.map((sk) => {
                const on = f.skills.includes(sk);
                return (
                  <button
                    key={sk}
                    onClick={() => set("skills", on ? f.skills.filter((x) => x !== sk) : [...f.skills, sk])}
                    className={cn(
                      "rounded-md border px-2 py-1 text-xs transition",
                      on ? "border-primary bg-primary/20 text-foreground" : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>
          <label className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm">
            Seeking a co-founder
            <Switch checked={f.cofounderOnly} onCheckedChange={(v) => set("cofounderOnly", v)} />
          </label>
        </aside>
        <section>
          <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>
              <span className="font-semibold text-foreground">{results.length}</span> {results.length === 1 ? "person" : "people"}
            </span>
            {f.skills.map((sk) => (
              <button key={sk} onClick={() => set("skills", f.skills.filter((x) => x !== sk))} className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary-glow">
                {sk} <X className="size-3" />
              </button>
            ))}
          </div>
          {results.length === 0 ? (
            <div className="surface-card p-12 text-center">
              <p className="font-display text-xl font-semibold">No one matches those filters yet</p>
              <p className="mt-2 text-sm text-muted-foreground">Try removing a filter or searching a broader term.</p>
              <Button variant="glass" className="mt-6" onClick={() => setF(EMPTY_PEOPLE_FILTERS)}>Reset search</Button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((p) => <PersonCard key={p.id} person={p} />)}
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
