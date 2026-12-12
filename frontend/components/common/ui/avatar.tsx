"use client";

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import { cn } from "@/utils/cn";

type AvatarSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "size-8 text-label-sm",
  md: "size-10 text-label-lg",
  lg: "size-14 text-title-md",
};

type AvatarProps = {
  /** Image URL, e.g. the Google profile picture. Falls back to initials when missing or broken. */
  src?: string | null;
  /** Person's name, used for the alt text and the initials fallback. */
  name?: string | null;
  size?: AvatarSize;
  className?: string;
};

function getInitials(name?: string | null) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0]?.slice(0, 2) ?? "?");
  return initials.toUpperCase();
}

/** Round user avatar: profile picture with an initials fallback. */
export function Avatar({ src, name, size = "md", className }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-container text-on-primary-container font-label select-none",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {src && (
        <AvatarPrimitive.Image
          src={src}
          alt={name ?? ""}
          // Google avatar URLs reject requests that send a referrer.
          referrerPolicy="no-referrer"
          className="size-full object-cover"
        />
      )}
      <AvatarPrimitive.Fallback aria-label={name ?? undefined}>{getInitials(name)}</AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
