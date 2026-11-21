import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, Eye, Plus, Trash2 } from "lucide-react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { AppShell, PageHeader } from "@/components/vl/app-shell";
import { FilterSelect } from "@/components/vl/filter-select";
import { TagInput } from "@/components/vl/tag-input";
import { UserAvatar } from "@/components/vl/user-avatar";
import { profileCompleteness, uid } from "@/lib/actions";
import { store, useCurrentUser } from "@/lib/store";
import { INDUSTRIES, ROLES, type Profile, type Role } from "@/lib/types";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — VentureLink" },
      { name: "description", content: "Edit your VentureLink profile: skills, experience, education and what you're looking for." },
      { property: "og:title", content: "My Profile — VentureLink" },
      { property: "og:description", content: "Edit your skills, experience and what you're looking for." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <ProfileEditor />
    </AppShell>
  ),
});

/** Shrinks an uploaded photo to a 320px square so it fits in browser storage. */
function resizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const size = 320;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d")!;
        const min = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function Field({ label, htmlFor, children, hint }: { label: string; htmlFor?: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ProfileEditor() {
  const me = useCurrentUser()!;
  const [p, setP] = useState<Profile>(me);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((prev) => ({ ...prev, [k]: v }));
  const completeness = profileCompleteness(p);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    try {
      set("avatar", await resizeImage(f));
    } catch {
      toast.error("Couldn't read that image.");
    }
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!p.name.trim()) {
      toast.error("Name can't be empty.");
      return;
    }
    store.updateProfile({
      ...p,
      education: p.education.filter((x) => x.school.trim()),
      experience: p.experience.filter((x) => x.title.trim() || x.company.trim()),
    });
    toast.success("Profile saved");
  };

  return (
    <form onSubmit={save}>
      <PageHeader
        title="My Profile"
        subtitle="A complete profile gets up to 5× more connection requests."
        action={
          <div className="flex gap-2">
            <Button asChild variant="glass"><Link to="/people/$id" params={{ id: me.id }}><Eye /> Preview</Link></Button>
            <Button type="submit" variant="hero">Save changes</Button>
          </div>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-6">
          <div className="surface-card p-6 text-center">
            <div className="relative mx-auto w-fit">
              <UserAvatar name={p.name} src={p.avatar} className="size-28 text-3xl" />
              <button type="button" onClick={() => fileRef.current?.click()} aria-label="Upload profile picture" className="absolute bottom-0 right-0 grid size-9 place-items-center rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
                <Camera className="size-4" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
            </div>
            <p className="mt-4 font-display text-lg font-semibold">{p.name || "Your name"}</p>
            <p className="text-sm text-muted-foreground">{p.role}</p>
            {p.avatar && (
              <button type="button" onClick={() => set("avatar", "")} className="mt-2 text-xs text-muted-foreground hover:text-destructive">Remove photo</button>
            )}
            <div className="mt-6 text-left">
              <div className="flex justify-between text-sm"><span>Profile strength</span><span className="text-primary-glow">{completeness}%</span></div>
              <Progress value={completeness} className="mt-2 h-2" />
            </div>
          </div>
          <label className="surface-card flex items-center justify-between gap-3 p-5 text-sm">
            <span>
              <span className="block font-medium">Open to co-founding</span>
              <span className="text-xs text-muted-foreground">Show the co-founder badge on your profile</span>
            </span>
            <Switch checked={p.lookingForCofounder} onCheckedChange={(v) => set("lookingForCofounder", v)} />
          </label>
        </aside>

        <div className="space-y-6">
          <section className="surface-card space-y-4 p-6">
            <h2 className="text-lg font-semibold">Basics</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Full name" htmlFor="pf-name"><Input id="pf-name" value={p.name} onChange={(e) => set("name", e.target.value)} /></Field>
              <Field label="Location" htmlFor="pf-loc"><Input id="pf-loc" value={p.location} onChange={(e) => set("location", e.target.value)} /></Field>
            </div>
            <Field label="Headline" htmlFor="pf-head"><Input id="pf-head" value={p.headline} onChange={(e) => set("headline", e.target.value)} placeholder="e.g. Full-stack engineer exploring climate tech" /></Field>
            <div className="grid gap-4 md:grid-cols-3">
              <FilterSelect label="Professional role" value={p.role} onChange={(v) => v && set("role", v as Role)} options={ROLES} allLabel="Select…" />
              <FilterSelect label="Main industry" value={p.industry} onChange={(v) => v && set("industry", v)} options={INDUSTRIES} allLabel="Select…" />
              <Field label="Years of experience" htmlFor="pf-exp">
                <Input id="pf-exp" type="number" min={0} max={50} value={p.experienceYears} onChange={(e) => set("experienceYears", Math.max(0, Number(e.target.value) || 0))} />
              </Field>
            </div>
            <Field label="About" htmlFor="pf-about">
              <Textarea id="pf-about" rows={4} value={p.about} onChange={(e) => set("about", e.target.value)} placeholder="Your story, what you've built, what excites you." />
            </Field>
          </section>

          <section className="surface-card space-y-4 p-6">
            <h2 className="text-lg font-semibold">Skills & interests</h2>
            <Field label="Skills" htmlFor="pf-skills"><TagInput id="pf-skills" value={p.skills} onChange={(v) => set("skills", v)} placeholder="Add a skill and press Enter" /></Field>
            <Field label="Startup interests" htmlFor="pf-int"><TagInput id="pf-int" value={p.interests} onChange={(v) => set("interests", v)} suggestions={INDUSTRIES} placeholder="Industries you care about" /></Field>
          </section>

          <section className="surface-card space-y-4 p-6">
            <h2 className="text-lg font-semibold">Co-founder fit</h2>
            <Field label="What I'm looking for" htmlFor="pf-look">
              <Textarea id="pf-look" rows={3} value={p.lookingFor} onChange={(e) => set("lookingFor", e.target.value)} placeholder="e.g. A technical co-founder with ML experience" />
            </Field>
            <Field label="What I can contribute" htmlFor="pf-contrib">
              <Textarea id="pf-contrib" rows={3} value={p.contribute} onChange={(e) => set("contribute", e.target.value)} placeholder="e.g. Sales, fundraising and a network in healthcare" />
            </Field>
          </section>

          <section className="surface-card space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Experience</h2>
              <Button type="button" size="sm" variant="glass" onClick={() => set("experience", [...p.experience, { id: uid("exp"), title: "", company: "", period: "" }])}>
                <Plus /> Add
              </Button>
            </div>
            {p.experience.length === 0 && <p className="text-sm text-muted-foreground">Add the roles that shaped you.</p>}
            {p.experience.map((x, i) => (
              <div key={x.id} className="grid gap-2 rounded-xl border border-border p-3 md:grid-cols-[1fr_1fr_160px_auto]">
                <Input aria-label="Title" placeholder="Title" value={x.title} onChange={(e) => set("experience", p.experience.map((y, j) => (j === i ? { ...y, title: e.target.value } : y)))} />
                <Input aria-label="Company" placeholder="Company" value={x.company} onChange={(e) => set("experience", p.experience.map((y, j) => (j === i ? { ...y, company: e.target.value } : y)))} />
                <Input aria-label="Period" placeholder="2021 – present" value={x.period} onChange={(e) => set("experience", p.experience.map((y, j) => (j === i ? { ...y, period: e.target.value } : y)))} />
                <Button type="button" variant="ghost" size="icon" aria-label="Remove experience" onClick={() => set("experience", p.experience.filter((_, j) => j !== i))}><Trash2 /></Button>
              </div>
            ))}
          </section>

          <section className="surface-card space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Education</h2>
              <Button type="button" size="sm" variant="glass" onClick={() => set("education", [...p.education, { id: uid("edu"), school: "", degree: "", year: "" }])}>
                <Plus /> Add
              </Button>
            </div>
            {p.education.length === 0 && <p className="text-sm text-muted-foreground">Add your school or university.</p>}
            {p.education.map((x, i) => (
              <div key={x.id} className="grid gap-2 rounded-xl border border-border p-3 md:grid-cols-[1fr_1fr_110px_auto]">
                <Input aria-label="School" placeholder="School" value={x.school} onChange={(e) => set("education", p.education.map((y, j) => (j === i ? { ...y, school: e.target.value } : y)))} />
                <Input aria-label="Degree" placeholder="Degree" value={x.degree} onChange={(e) => set("education", p.education.map((y, j) => (j === i ? { ...y, degree: e.target.value } : y)))} />
                <Input aria-label="Year" placeholder="Year" value={x.year} onChange={(e) => set("education", p.education.map((y, j) => (j === i ? { ...y, year: e.target.value } : y)))} />
                <Button type="button" variant="ghost" size="icon" aria-label="Remove education" onClick={() => set("education", p.education.filter((_, j) => j !== i))}><Trash2 /></Button>
              </div>
            ))}
          </section>
          <div className="flex justify-end">
            <Button type="submit" variant="hero" size="lg">Save changes</Button>
          </div>
        </div>
      </div>
    </form>
  );
}
