import { cn } from "@/lib/utils";

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function UserAvatar({
  name,
  src,
  className,
}: {
  name: string;
  src?: string | undefined;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-primary text-sm font-semibold text-primary-foreground ring-2 ring-border",
        className,
      )}
    >
      {src ? (
        <img src={src} alt={name} className="size-full object-cover" loading="lazy" />
      ) : (
        <span>{initials(name) || "?"}</span>
      )}
    </span>
  );
}
