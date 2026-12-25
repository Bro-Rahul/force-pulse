"use client";

import { useState } from "react";
import type { ImageLoadingStatus } from "@base-ui/react/avatar";
import { Avatar, AvatarFallback, AvatarImage } from "@/common/components/ui/avatar";
import { Skeleton } from "@/common/components/ui/skeleton";
import { cn } from "@/common/lib/utils";

type UserAvatarProps = {
  name: string;
  src?: string | null;
  size?: "sm" | "default" | "lg";
  className?: string;
};

const initials = (name: string) =>
  name
    .trim()
    .split(/[\s._@-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("") || "?";

/** Pulsing circle shown while the photo (or the session) is loading. */
export function UserAvatarSkeleton({ className }: { className?: string }) {
  return (
    <Skeleton
      aria-hidden
      className={cn(
        "size-8 shrink-0 rounded-full bg-surface-container-high motion-reduce:animate-none",
        className,
      )}
    />
  );
}

/**
 * Round user photo. Shows a skeleton while the photo loads and gold initials
 * only if there is no photo or it fails to load.
 */
export function UserAvatar({ name, src, size = "default", className }: UserAvatarProps) {
  const [status, setStatus] = useState<ImageLoadingStatus>(src ? "loading" : "error");
  const showInitials = !src || status === "error";

  return (
    <Avatar size={size} className={className}>
      {src ? (
        // Google photo URLs (lh3.googleusercontent.com) can 403 when a referrer is sent.
        <AvatarImage
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onLoadingStatusChange={setStatus}
        />
      ) : null}
      <AvatarFallback
        aria-label={showInitials ? name : undefined}
        className="bg-secondary-container type-label text-on-secondary-container"
      >
        {showInitials ? initials(name) : <UserAvatarSkeleton className="size-full" />}
      </AvatarFallback>
    </Avatar>
  );
}
