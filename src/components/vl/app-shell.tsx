import { Link, useNavigate } from "@tanstack/react-router";
import {
  Compass,
  Home,
  Lightbulb,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  User,
  Users,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useHydrated } from "@/hooks/use-hydrated";
import { connectionsOf } from "@/lib/actions";
import { store, useAppState, useCurrentUser } from "@/lib/store";
import { Logo } from "./logo";
import { SiteFooter } from "./site-footer";
import { SiteNav } from "./site-nav";
import { UserAvatar } from "./user-avatar";

const APP_LINKS = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/cofounders", label: "Find Co-Founder", icon: Search },
  { to: "/ideas", label: "Startup Ideas", icon: Lightbulb },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/connections", label: "Connections", icon: Users },
  { to: "/messages", label: "Messages", icon: MessageCircle },
  { to: "/profile", label: "My Profile", icon: User },
] as const;

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const s = useAppState();
  const me = useCurrentUser();
  const navigate = useNavigate();
  const pending = me ? connectionsOf(s, me.id).incoming.length : 0;
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {APP_LINKS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-sidebar-foreground/75 transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground data-[status=active]:shadow-card"
          >
            <Icon className="size-4" />
            <span className="flex-1">{label}</span>
            {to === "/connections" && pending > 0 && (
              <span className="grid min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
                {pending}
              </span>
            )}
          </Link>
        ))}
      </nav>
      {me && (
        <div className="m-3 flex items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/50 p-3">
          <UserAvatar name={me.name} src={me.avatar} className="size-9" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{me.name}</p>
            <p className="truncate text-xs text-muted-foreground">{me.role}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Log out"
            onClick={() => {
              store.logout();
              navigate({ to: "/login", replace: true });
            }}
          >
            <LogOut />
          </Button>
        </div>
      )}
    </div>
  );
}

function SignedInLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-sidebar-border bg-sidebar lg:block">
        <SidebarNav />
      </aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-xl lg:hidden">
        <Logo />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 border-sidebar-border bg-sidebar p-0">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SidebarNav onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}

/** Shows the sidebar app layout when signed in, otherwise the public site header and footer. */
export function Shell({ children }: { children: ReactNode }) {
  const me = useCurrentUser();
  if (me) return <SignedInLayout>{children}</SignedInLayout>;
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-5 py-10">{children}</main>
      <SiteFooter />
    </div>
  );
}

/** Signed-in only page: sends visitors without a session to login. */
export function AppShell({ children }: { children: ReactNode }) {
  const me = useCurrentUser();
  const hydrated = useHydrated();
  const navigate = useNavigate();
  useEffect(() => {
    if (hydrated && !me) navigate({ to: "/login", replace: true });
  }, [hydrated, me, navigate]);
  if (!me) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }
  return <SignedInLayout>{children}</SignedInLayout>;
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 animate-rise">
      <div>
        <h1 className="text-3xl font-bold md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
