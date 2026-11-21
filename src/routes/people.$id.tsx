import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Briefcase, GraduationCap, HandHeart, MapPin, Search, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Shell } from "@/components/vl/app-shell";
import { ConnectButton } from "@/components/vl/connect-button";
import { IdeaCard } from "@/components/vl/idea-card";
import { UserAvatar } from "@/components/vl/user-avatar";
import { findPerson } from "@/lib/actions";
import { DEMO_PROFILES } from "@/lib/mock-data";
import { useAppState } from "@/lib/store";

export const Route = createFileRoute("/people/$id")({
  head: ({ params }) => {
    const p = DEMO_PROFILES.find((x) => x.id === params.id);
    const title = p ? `${p.name} — ${p.role} on VentureLink` : "Member profile — VentureLink";
    const description = p ? p.headline : "See this builder's skills, experience and what they're looking for.";
    const meta = [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ];
    if (p) meta.push({ property: "og:image", content: p.avatar }, { name: "twitter:image", content: p.avatar });
    return { meta };
  },
  component: PersonPage,
});

function Section({ icon: Icon, title, children }: { icon: typeof Search; title: string; children: React.ReactNode }) {
  return (
    <section className="surface-card p-6">
      <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
        <Icon className="size-4 text-primary-glow" /> {title}
      </h2>
      {children}
    </section>
  );
}

function PersonPage() {
  const { id } = Route.useParams();
  const s = useAppState();
  const p = findPerson(s, id);

  if (!p) {
    return (
      <Shell>
        <div className="surface-card mx-auto max-w-md p-10 text-center">
          <p className="font-display text-xl font-semibold">Profile not found</p>
          <Link to="/cofounders" className="mt-4 inline-block text-sm text-primary-glow hover:underline">Back to directory</Link>
        </div>
      </Shell>
    );
  }
  const ideas = s.ideas.filter((i) => i.authorId === p.id);

  return (
    <Shell>
      <Link to="/cofounders" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Directory
      </Link>
      <div className="relative overflow-hidden rounded-3xl border border-border p-8 animate-rise">
        <div className="pointer-events-none absolute inset-0 bg-hero-glow" />
        <div className="relative flex flex-wrap items-center gap-6">
          <UserAvatar name={p.name} src={p.avatar} className="size-28 text-3xl ring-4" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold md:text-4xl">{p.name}</h1>
              {p.lookingForCofounder && <Badge variant="success" className="gap-1"><Sparkles className="size-3" /> Seeking co-founder</Badge>}
            </div>
            <p className="mt-1 text-lg text-foreground/80">{p.headline}</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span>{p.role}</span>
              <span className="flex items-center gap-1"><MapPin className="size-3.5" /> {p.location}</span>
              <span>{p.experienceYears} yrs experience</span>
              <span>{p.industry}</span>
            </p>
          </div>
          <ConnectButton personId={p.id} size="lg" />
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Section icon={Sparkles} title="About">
            <p className="leading-relaxed text-foreground/85">{p.about || "This member hasn't written an about section yet."}</p>
          </Section>
          <div className="grid gap-6 md:grid-cols-2">
            <Section icon={Search} title="Looking for">
              <p className="text-sm text-foreground/85">{p.lookingFor || "—"}</p>
            </Section>
            <Section icon={HandHeart} title="Can contribute">
              <p className="text-sm text-foreground/85">{p.contribute || "—"}</p>
            </Section>
          </div>
          <Section icon={Briefcase} title="Experience">
            {p.experience.length ? (
              <ol className="space-y-4">
                {p.experience.map((e) => (
                  <li key={e.id} className="border-l-2 border-primary/40 pl-4">
                    <p className="font-medium">{e.title}</p>
                    <p className="text-sm text-muted-foreground">{e.company} · {e.period}</p>
                  </li>
                ))}
              </ol>
            ) : <p className="text-sm text-muted-foreground">No experience added yet.</p>}
          </Section>
          {ideas.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold">Ideas by {p.name.split(" ")[0]}</h2>
              <div className="grid gap-5 md:grid-cols-2">{ideas.map((i) => <IdeaCard key={i.id} idea={i} />)}</div>
            </div>
          )}
        </div>
        <div className="space-y-6">
          <Section icon={Sparkles} title="Skills">
            <div className="flex flex-wrap gap-1.5">{p.skills.map((sk) => <Badge key={sk} variant="skill">{sk}</Badge>)}</div>
          </Section>
          <Section icon={HandHeart} title="Startup interests">
            <div className="flex flex-wrap gap-1.5">{p.interests.map((sk) => <Badge key={sk} variant="soft">{sk}</Badge>)}</div>
          </Section>
          <Section icon={GraduationCap} title="Education">
            {p.education.length ? (
              <ul className="space-y-3">
                {p.education.map((e) => (
                  <li key={e.id}>
                    <p className="font-medium">{e.school}</p>
                    <p className="text-sm text-muted-foreground">{e.degree}{e.year && ` · ${e.year}`}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted-foreground">No education added yet.</p>}
          </Section>
        </div>
      </div>
    </Shell>
  );
}
