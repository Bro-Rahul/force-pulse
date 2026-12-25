"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import toast from "react-hot-toast";
import { LoaderCircle, LogOut } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { cn } from "@/common/lib/utils";

type SignOutButtonProps = {
  /** "icon": round icon-only button (header). "full": labelled, full-width (mobile drawer). */
  variant?: "icon" | "full";
  className?: string;
};

export function SignOutButton({ variant = "icon", className }: SignOutButtonProps) {
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    setPending(true);
    try {
      await signOut({ callbackUrl: ROUTES.login });
    } catch {
      toast.error("Couldn't sign out. Check your connection and try again.", { id: "sign-out-error" });
      setPending(false);
    }
  };

  const Icon = pending ? LoaderCircle : LogOut;
  const icon = (
    <Icon
      aria-hidden
      className={cn("size-4.5", pending && "animate-spin motion-reduce:animate-none")}
    />
  );

  if (variant === "full") {
    return (
      <Button
        variant="outline"
        size="lg"
        onClick={handleClick}
        disabled={pending}
        aria-busy={pending}
        className={cn("w-full", className)}
      >
        {icon}
        {pending ? "Signing out…" : "Sign out"}
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleClick}
      disabled={pending}
      aria-busy={pending}
      aria-label="Sign out"
      title="Sign out"
      className={cn("rounded-full text-on-surface-variant hover:text-error", className)}
    >
      {icon}
    </Button>
  );
}
