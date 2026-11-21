import type { ReactNode } from "react";
import { DEMO_PROFILES } from "@/lib/mock-data";
import { Logo } from "./logo";
import { UserAvatar } from "./user-avatar";

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const quote = DEMO_PROFILES[1]!;
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10 animate-rise">
          <h1 className="text-4xl font-bold">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden border-l border-border bg-surface lg:block">
        <div className="absolute inset-0 bg-hero-glow" />
        <div className="absolute inset-0 bg-grid" />
        <div className="relative flex h-full flex-col justify-end p-14">
          <div className="mb-10 flex -space-x-4">
            {DEMO_PROFILES.slice(0, 7).map((p) => (
              <UserAvatar key={p.id} name={p.name} src={p.avatar} className="size-14 ring-4 ring-surface" />
            ))}
          </div>
          <blockquote className="font-display text-3xl font-semibold leading-snug">
            “I met my co-founder on VentureLink in week one. Six months later we closed our pre-seed.”
          </blockquote>
          <div className="mt-6 flex items-center gap-3">
            <UserAvatar name={quote.name} src={quote.avatar} />
            <div>
              <p className="font-medium">{quote.name}</p>
              <p className="text-sm text-muted-foreground">{quote.headline}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
