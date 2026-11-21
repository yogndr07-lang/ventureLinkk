import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, Trash2, Users } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { findPerson } from "@/lib/actions";
import { store, useAppState } from "@/lib/store";
import type { Idea } from "@/lib/types";
import { cn } from "@/lib/utils";
import { UserAvatar } from "./user-avatar";

const stageTone: Record<string, string> = {
  Idea: "bg-foreground/10 text-foreground/80",
  Validation: "bg-warning/15 text-warning",
  MVP: "bg-primary/15 text-primary-glow",
  "Early Traction": "bg-success/15 text-success",
  Scaling: "bg-success/25 text-success",
};

export function IdeaCard({ idea }: { idea: Idea }) {
  const s = useAppState();
  const navigate = useNavigate();
  const author = findPerson(s, idea.authorId);
  const me = s.sessionUserId;
  const mine = me === idea.authorId;
  const interested = !!me && idea.interested.includes(me);
  const people = idea.interested.map((id) => findPerson(s, id)).filter((p) => !!p);

  return (
    <article className="surface-card flex flex-col p-6 transition duration-300 hover:border-primary/40">
      <div className="flex items-center justify-between gap-3">
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", stageTone[idea.stage])}>{idea.stage}</span>
        <span className="text-xs text-muted-foreground">{formatDistanceToNow(idea.createdAt, { addSuffix: true })}</span>
      </div>
      <h3 className="mt-4 text-xl font-bold">{idea.name}</h3>
      <p className="mt-1 text-xs font-medium uppercase tracking-wider text-primary-glow">{idea.industry}</p>
      <p className="mt-3 text-sm leading-relaxed text-foreground/80">{idea.description}</p>
      <div className="mt-4">
        <p className="mb-2 text-xs text-muted-foreground">Looking for</p>
        <div className="flex flex-wrap gap-1.5">
          {idea.skills.map((sk) => (
            <Badge key={sk} variant="skill">{sk}</Badge>
          ))}
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 mt-6">
        {author && (
          <Link to="/people/$id" params={{ id: author.id }} className="flex items-center gap-2 text-sm hover:text-primary-glow">
            <UserAvatar name={author.name} src={author.avatar} className="size-7 text-xs" />
            <span className="font-medium">{mine ? "You" : author.name}</span>
          </Link>
        )}
        <div className="flex items-center gap-2">
          {people.length > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground" title={people.map((p) => p.name).join(", ")}>
              <Users className="size-3.5" /> {people.length}
            </span>
          )}
          {mine ? (
            <Button size="sm" variant="ghost" onClick={() => store.deleteIdea(idea.id)} aria-label="Delete idea">
              <Trash2 />
            </Button>
          ) : (
            <Button
              size="sm"
              variant={interested ? "success" : "hero"}
              onClick={() => (me ? store.toggleInterest(idea.id) : navigate({ to: "/signup" }))}
            >
              <Heart className={cn(interested && "fill-current")} />
              {interested ? "Interested" : "Interested in collaborating"}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
