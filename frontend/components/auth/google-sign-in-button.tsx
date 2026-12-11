"use client";

import { signIn } from "next-auth/react";
import Image from "next/image";
import { useState } from "react";
import { AUTH_COPY } from "@/constants/auth";
import { IMAGES } from "@/constants/images";
import { cn } from "@/utils/cn";

type GoogleSignInButtonProps = {
  /** Where to send the user after a successful sign-in. */
  callbackUrl: string;
};

/** Starts the Google sign-in. Shows a pending state while redirecting. */
export function GoogleSignInButton({ callbackUrl }: GoogleSignInButtonProps) {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    try {
      await signIn("google", { callbackUrl });
    } catch {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-busy={pending}
      className={cn(
        "btn w-full gap-gutter-md py-3.5 rounded-md border border-outline-variant",
        "bg-surface-container-lowest text-on-surface shadow-sm",
        "hover:bg-surface-variant hover:border-primary",
        "disabled:opacity-60",
      )}
    >
      <Image
        src={IMAGES.googleLogoImage.image}
        alt={IMAGES.googleLogoImage.alt}
        width={20}
        height={20}
        className={cn("shrink-0", pending && "animate-pulse")}
      />
      <span>{pending ? AUTH_COPY.googleButtonPending : AUTH_COPY.googleButton}</span>
    </button>
  );
}
