import Image from "next/image";
import { images } from "@/constants/images";
import { initialsOf, teamBannerSrc } from "@/lib/teams";
import { cn } from "@/lib/utils";
import type { Team } from "@/types/teams/TeamTypes";

/**
 * A team's banner, filling its (relatively positioned, sized) parent. String banners (remote or object URLs)
 * skip the image optimiser. Paths the backend stored but doesn't serve fall back to the stadium image.
 */
export function TeamBannerImage({
  name,
  banner,
  sizes,
  priority,
}: {
  name: string;
  banner?: Team["banner"] | null;
  sizes: string;
  priority?: boolean;
}) {
  const src = teamBannerSrc(banner) ?? images.heroScreenImage.src;
  return (
    <Image
      src={src}
      alt={`${name} banner`}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={typeof src === "string"}
      className="object-cover"
    />
  );
}

/** Square initials tile for a team: forest + gold when you run it, tonal otherwise. */
export function TeamMonogram({ name, highlight }: { name: string; highlight: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg font-display text-title-md",
        highlight ? "bg-primary text-secondary-container" : "bg-surface-container-highest text-primary",
      )}
    >
      {initialsOf(name)}
    </div>
  );
}

/** Round initials avatar for a squad member; the signed-in user's is forest + gold. */
export function PlayerInitials({ name, highlight, small }: { name: string; highlight: boolean; small?: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full text-label-sm",
        small ? "size-8" : "size-9",
        highlight ? "bg-primary text-secondary-container" : "bg-surface-variant text-primary",
      )}
    >
      {initialsOf(name)}
    </div>
  );
}
