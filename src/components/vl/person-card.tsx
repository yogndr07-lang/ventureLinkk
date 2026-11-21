import { Link } from "@tanstack/react-router";
import { MapPin, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Profile } from "@/lib/types";
import { ConnectButton } from "./connect-button";
import { UserAvatar } from "./user-avatar";

export function PersonCard({ person, compact = false }: { person: Profile; compact?: boolean }) {
  return (
    <article className="surface-card group flex flex-col p-5 transition duration-300 hover:-translate-y-1 hover:border-primary/40">
      <div className="flex items-start gap-3.5">
        <Link to="/people/$id" params={{ id: person.id }}>
          <UserAvatar name={person.name} src={person.avatar} className="size-14" />
        </Link>
        <div className="min-w-0 flex-1">
          <Link to="/people/$id" params={{ id: person.id }} className="block truncate font-display text-base font-semibold hover:text-primary-glow">
            {person.name}
          </Link>
          <p className="text-sm text-muted-foreground">{person.role}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3 shrink-0" /> <span className="truncate">{person.location || "Location not set"}</span>
          </p>
          {person.lookingForCofounder && (
            <Badge variant="success" className="mt-2 gap-1">
              <Sparkles className="size-3" /> Seeking co-founder
            </Badge>
          )}
        </div>
      </div>
      {!compact && <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-foreground/80">{person.about || person.headline}</p>}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {person.skills.slice(0, compact ? 3 : 4).map((s) => (
          <Badge key={s} variant="skill">{s}</Badge>
        ))}
      </div>
      {!compact && person.interests.length > 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          Into <span className="text-foreground/80">{person.interests.slice(0, 3).join(" · ")}</span>
        </p>
      )}
      <div className="mt-auto flex items-center gap-2 pt-5">
        <ConnectButton personId={person.id} className="flex-1" />
        <Link to="/people/$id" params={{ id: person.id }} className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground">
          View
        </Link>
      </div>
    </article>
  );
}
