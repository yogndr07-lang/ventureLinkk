import { Link, useNavigate } from "@tanstack/react-router";
import { Check, Clock, MessageCircle, UserPlus } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { findConnection, relationStatus } from "@/lib/actions";
import { store, useAppState } from "@/lib/store";

export function ConnectButton({ personId, size = "sm", className }: { personId: string; size?: ButtonProps["size"]; className?: string }) {
  const s = useAppState();
  const navigate = useNavigate();
  const me = s.sessionUserId;
  const status = relationStatus(s, me, personId);

  if (status === "self") {
    return (
      <Button asChild size={size} variant="glass" className={className}>
        <Link to="/profile">Edit profile</Link>
      </Button>
    );
  }
  if (status === "connected") {
    return (
      <Button asChild size={size} variant="success" className={className}>
        <Link to="/messages" search={{ with: personId }}>
          <MessageCircle /> Message
        </Link>
      </Button>
    );
  }
  if (status === "outgoing") {
    return (
      <Button size={size} variant="glass" className={className} disabled>
        <Clock /> Pending
      </Button>
    );
  }
  if (status === "incoming") {
    const c = me ? findConnection(s, me, personId) : undefined;
    return (
      <Button size={size} variant="hero" className={className} onClick={() => c && store.respond(c.id, true)}>
        <Check /> Accept
      </Button>
    );
  }
  return (
    <Button
      size={size}
      variant="hero"
      className={className}
      onClick={() => {
        if (!me) {
          navigate({ to: "/signup" });
          return;
        }
        store.connect(personId);
      }}
    >
      <UserPlus /> Connect
    </Button>
  );
}
