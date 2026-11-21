import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, MessageCircle, Send } from "lucide-react";
import { format } from "date-fns";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/vl/app-shell";
import { UserAvatar } from "@/components/vl/user-avatar";
import { connectionsOf, findPerson, otherSide, relationStatus, threadWith } from "@/lib/actions";
import { store, useAppState, useCurrentUser } from "@/lib/store";
import { cn } from "@/lib/utils";

type MessagesSearch = { with?: string };

export const Route = createFileRoute("/messages")({
  validateSearch: (s: Record<string, unknown>): MessagesSearch =>
    typeof s["with"] === "string" && s["with"] ? { with: s["with"] } : {},
  head: () => ({
    meta: [
      { title: "Messages — VentureLink" },
      { name: "description", content: "Chat with your VentureLink connections." },
      { property: "og:title", content: "Messages — VentureLink" },
      { property: "og:description", content: "Chat with your connections." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <Messages />
    </AppShell>
  ),
});

function Messages() {
  const s = useAppState();
  const me = useCurrentUser()!;
  const { with: activeId } = Route.useSearch();
  const navigate = useNavigate();
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const threads = useMemo(() => {
    const ids = new Set<string>(connectionsOf(s, me.id).accepted.map((c) => otherSide(c, me.id)));
    s.messages.forEach((m) => {
      if (m.from === me.id) ids.add(m.to);
      if (m.to === me.id) ids.add(m.from);
    });
    return [...ids]
      .map((id) => {
        const person = findPerson(s, id);
        const msgs = threadWith(s, me.id, id);
        return person ? { person, last: msgs.at(-1) } : null;
      })
      .filter((t) => t !== null)
      .sort((a, b) => (b.last?.createdAt ?? 0) - (a.last?.createdAt ?? 0));
  }, [s, me.id]);

  const active = activeId ? findPerson(s, activeId) : undefined;
  const thread = active ? threadWith(s, me.id, active.id) : [];
  const canMessage = active ? relationStatus(s, me.id, active.id) === "connected" : false;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread.length, activeId]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    store.message(active.id, draft);
    setDraft("");
  };

  return (
    <div className="surface-card grid h-[calc(100vh-8rem)] overflow-hidden p-0 md:grid-cols-[300px_1fr] lg:h-[calc(100vh-5rem)]">
      <aside className={cn("flex flex-col border-r border-border", active && "hidden md:flex")}>
        <div className="border-b border-border p-5">
          <h1 className="text-2xl font-bold">Messages</h1>
        </div>
        <div className="flex-1 overflow-y-auto">
          {threads.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              Connect with someone to start a conversation. <Link to="/cofounders" className="text-primary-glow hover:underline">Find people</Link>
            </p>
          ) : (
            threads.map(({ person, last }) => (
              <Link
                key={person.id}
                to="/messages"
                search={{ with: person.id }}
                className={cn("flex items-center gap-3 border-b border-border/60 px-5 py-4 transition hover:bg-foreground/5", person.id === activeId && "bg-primary/10")}
              >
                <UserAvatar name={person.name} src={person.avatar} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{person.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {last ? `${last.from === me.id ? "You: " : ""}${last.text}` : "Say hello 👋"}
                  </p>
                </div>
              </Link>
            ))
          )}
        </div>
      </aside>
      <section className={cn("flex min-h-0 flex-col", !active && "hidden md:flex")}>
        {active ? (
          <>
            <header className="flex items-center gap-3 border-b border-border px-5 py-4">
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Back" onClick={() => navigate({ to: "/messages", search: {} })}>
                <ArrowLeft />
              </Button>
              <UserAvatar name={active.name} src={active.avatar} />
              <div className="min-w-0">
                <Link to="/people/$id" params={{ id: active.id }} className="font-medium hover:text-primary-glow">{active.name}</Link>
                <p className="truncate text-xs text-muted-foreground">{active.headline}</p>
              </div>
            </header>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {thread.length === 0 && (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  You're connected with {active.name.split(" ")[0]}. Start the conversation!
                </p>
              )}
              {thread.map((m) => {
                const mine = m.from === me.id;
                return (
                  <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                    <div className={cn("max-w-[75%] rounded-2xl px-4 py-2.5 text-sm animate-rise", mine ? "rounded-br-md bg-gradient-primary text-primary-foreground" : "rounded-bl-md bg-surface-raised")}>
                      <p>{m.text}</p>
                      <p className={cn("mt-1 text-[10px]", mine ? "text-primary-foreground/70" : "text-muted-foreground")}>{format(m.createdAt, "p")}</p>
                    </div>
                  </div>
                );
              })}
              <div ref={endRef} />
            </div>
            {canMessage ? (
              <form onSubmit={submit} className="flex gap-2 border-t border-border p-4">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${active.name.split(" ")[0]}…`}
                  className="h-11 flex-1 rounded-xl border border-input bg-foreground/[0.03] px-4 text-sm outline-none focus:ring-2 focus:ring-ring/60"
                  aria-label="Message"
                />
                <Button type="submit" variant="hero" size="lg" disabled={!draft.trim()} aria-label="Send">
                  <Send />
                </Button>
              </form>
            ) : (
              <p className="border-t border-border p-4 text-center text-sm text-muted-foreground">You can message people once you're connected.</p>
            )}
          </>
        ) : (
          <div className="grid flex-1 place-items-center p-10 text-center">
            <div>
              <MessageCircle className="mx-auto size-10 text-primary-glow" />
              <p className="mt-4 font-display text-xl font-semibold">Pick a conversation</p>
              <p className="mt-1 text-sm text-muted-foreground">Choose someone on the left to start chatting.</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
