"use client";

import Image from "next/image";
import { useFormStatus } from "react-dom";
import { AUTH_COPY } from "@/constants/auth";
import { IMAGES } from "@/constants/images";
import { cn } from "@/utils/cn";

/** Submit button for the Google sign-in form. Shows a pending state while redirecting. */
export function GoogleSignInButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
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
