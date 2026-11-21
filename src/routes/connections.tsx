import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, MessageCircle, Undo2, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AppShell, PageHeader } from "@/components/vl/app-shell";
import { UserAvatar } from "@/components/vl/user-avatar";
import { connectionsOf, findPerson, otherSide } from "@/lib/actions";
import { store, useAppState, useCurrentUser } from "@/lib/store";
import type { Connection } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/connections")({
  head: () => ({
    meta: [
      { title: "Connections — VentureLink" },
      { name: "description", content: "Manage your connections and respond to connection requests." },
      { property: "og:title", content: "Connections — VentureLink" },
      { property: "og:description", content: "Manage your connections and requests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <Connections />
    </AppShell>
  ),
});

type Tab = "connections" | "incoming" | "sent";

function Connections() {
  const s = useAppState();
  const me = useCurrentUser()!;
  const { accepted, incoming, outgoing } = connectionsOf(s, me.id);
  const [tab, setTab] = useState<Tab>(incoming.length ? "incoming" : "connections");
  const lists: Record<Tab, Connection[]> = { connections: accepted, incoming, sent: outgoing };
  const labels: Record<Tab, string> = { connections: "My connections", incoming: "Requests", sent: "Sent" };
  const list = lists[tab];

  return (
    <>
      <PageHeader
        title="Connections"
        subtitle="Your network of potential co-founders and collaborators."
        action={<Button asChild variant="hero"><Link to="/cofounders">Find more people</Link></Button>}
      />
      <div className="mb-6 inline-flex rounded-xl border border-border bg-surface p-1">
        {(Object.keys(lists) as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn("flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm transition", tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            {labels[t]}
            <span className={cn("rounded-full px-1.5 text-xs", tab === t ? "bg-primary-foreground/20" : "bg-foreground/10")}>{lists[t].length}</span>
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <p className="font-display text-xl font-semibold">
            {tab === "connections" ? "No connections yet" : tab === "incoming" ? "No pending requests" : "No sent requests"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">Browse the directory and hit Connect on people you'd like to build with.</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((c) => {
            const p = findPerson(s, otherSide(c, me.id));
            if (!p) return null;
            return (
              <div key={c.id} className="surface-card flex items-center gap-4 p-4">
                <Link to="/people/$id" params={{ id: p.id }}>
                  <UserAvatar name={p.name} src={p.avatar} className="size-12" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to="/people/$id" params={{ id: p.id }} className="font-medium hover:text-primary-glow">{p.name}</Link>
                  <p className="truncate text-sm text-muted-foreground">{tab === "incoming" && c.note ? `“${c.note}”` : p.headline}</p>
                  <p className="text-xs text-muted-foreground">{formatDistanceToNow(c.createdAt, { addSuffix: true })}</p>
                </div>
                {tab === "connections" && (
                  <Button asChild size="sm" variant="glass"><Link to="/messages" search={{ with: p.id }}><MessageCircle /> Message</Link></Button>
                )}
                {tab === "incoming" && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="glass" onClick={() => store.respond(c.id, false)}><X /> Reject</Button>
                    <Button size="sm" variant="hero" onClick={() => store.respond(c.id, true)}><Check /> Accept</Button>
                  </div>
                )}
                {tab === "sent" && (
                  <Button size="sm" variant="ghost" onClick={() => store.cancel(c.id)}><Undo2 /> Withdraw</Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
