import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, Shell } from "@/components/vl/app-shell";
import { FilterSelect } from "@/components/vl/filter-select";
import { IdeaCard } from "@/components/vl/idea-card";
import { TagInput } from "@/components/vl/tag-input";
import { filterIdeas } from "@/lib/filters";
import { store, useAppState } from "@/lib/store";
import { INDUSTRIES, STAGES, type Stage } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ideas")({
  head: () => ({
    meta: [
      { title: "Startup Ideas — VentureLink" },
      { name: "description", content: "Explore startup ideas looking for collaborators, or post your own and find the people to build it with." },
      { property: "og:title", content: "Startup Ideas — VentureLink" },
      { property: "og:description", content: "Explore startup ideas looking for collaborators, or post your own." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Ideas,
});

function Ideas() {
  const s = useAppState();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [industry, setIndustry] = useState("");
  const [stage, setStage] = useState("");
  const [tab, setTab] = useState<"all" | "mine" | "interested">("all");
  const [open, setOpen] = useState(false);
  const me = s.sessionUserId;

  const list = useMemo(() => {
    let ideas = s.ideas;
    if (me && tab === "mine") ideas = ideas.filter((i) => i.authorId === me);
    if (me && tab === "interested") ideas = ideas.filter((i) => i.interested.includes(me));
    return filterIdeas(ideas, { q, industry, stage });
  }, [s.ideas, q, industry, stage, tab, me]);

  return (
    <Shell>
      <PageHeader
        title="Startup Ideas"
        subtitle="Ideas looking for builders. Raise your hand, or share yours and find the team."
        action={
          <Button variant="hero" size="lg" onClick={() => (me ? setOpen(true) : navigate({ to: "/signup" }))}>
            <Plus /> Post an idea
          </Button>
        }
      />
      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_200px_200px]">
        <label className="flex h-10 items-center gap-2 self-end rounded-xl border border-input bg-surface px-3 focus-within:ring-2 focus-within:ring-ring/60">
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ideas…" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" aria-label="Search ideas" />
        </label>
        <FilterSelect label="Industry" value={industry} onChange={setIndustry} options={INDUSTRIES} />
        <FilterSelect label="Stage" value={stage} onChange={setStage} options={STAGES} />
      </div>
      {me && (
        <div className="mb-6 inline-flex rounded-xl border border-border bg-surface p-1">
          {(["all", "mine", "interested"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn("rounded-lg px-4 py-1.5 text-sm transition", tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {t === "all" ? "All ideas" : t === "mine" ? "My ideas" : "I'm interested"}
            </button>
          ))}
        </div>
      )}
      {list.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <p className="font-display text-xl font-semibold">No ideas here yet</p>
          <p className="mt-2 text-sm text-muted-foreground">Be the first — post an idea and find collaborators.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((i) => <IdeaCard key={i.id} idea={i} />)}
        </div>
      )}
      <PostIdeaDialog open={open} onOpenChange={setOpen} />
    </Shell>
  );
}

function PostIdeaDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [industry, setIndustry] = useState<string>(INDUSTRIES[0]);
  const [stage, setStage] = useState<Stage>("Idea");
  const [skills, setSkills] = useState<string[]>([]);
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || description.trim().length < 20) {
      setError("Add a name and a description of at least 20 characters.");
      return;
    }
    if (skills.length === 0) {
      setError("Add at least one skill you need.");
      return;
    }
    store.postIdea({ name: name.trim(), description: description.trim(), industry, stage, skills });
    setName("");
    setDescription("");
    setSkills([]);
    setError("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-border bg-popover">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Share your startup idea</DialogTitle>
          <DialogDescription>Tell builders what you're working on and who you need.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="idea-name">Startup name</Label>
            <Input id="idea-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ledgerly" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="idea-desc">Description</Label>
            <Textarea id="idea-desc" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What problem are you solving, and for whom?" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FilterSelect label="Industry" value={industry} onChange={(v) => setIndustry(v || INDUSTRIES[0])} options={INDUSTRIES} allLabel="Choose…" />
            <FilterSelect label="Stage" value={stage} onChange={(v) => setStage((v || "Idea") as Stage)} options={STAGES} allLabel="Choose…" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="idea-skills">Skills required</Label>
            <TagInput id="idea-skills" value={skills} onChange={setSkills} placeholder="Type a skill and press Enter" suggestions={["Full-stack", "Design", "Sales", "ML", "Marketing", "Mobile"]} />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" variant="hero" size="lg" className="w-full">Publish idea</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
