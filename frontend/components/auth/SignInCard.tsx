import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { images } from "@/constants/images";

export function SignInCard() {
  return (
    <div className="relative z-10 flex w-full max-w-110 flex-col gap-gutter-lg rounded-3xl border-2 border-secondary-container/70 bg-surface-container-lowest p-gutter-lg text-on-surface shadow-2xl sm:p-gutter-xl">
      <div className="flex flex-col items-center gap-gutter-sm text-center">
        <Image
          {...images.logoImage}
          loading="eager"
          className="size-14 object-contain"
        />
        <h1 className="font-display text-headline-lg-mobile text-on-surface">Sign in to Force Pulse</h1>
        <p className="type-body text-on-surface-variant">
          Use your Google account to manage tournaments, team rosters, and live player auctions.
        </p>
      </div>

      <div className="flex flex-col gap-gutter-md">
        <GoogleSignInButton />

        <div className="flex items-start gap-gutter-sm rounded-lg border border-outline-variant bg-surface-container-low p-gutter-md">
          <ShieldCheck className="mt-0.5 size-4.5 shrink-0 text-primary" aria-hidden />
          <p className="text-label-sm text-pretty text-on-surface-variant">
            Instant, password-free sign-in. New organisers and players get an account automatically on
            first sign-in.
          </p>
        </div>
      </div>

      <p className="border-t border-outline-variant pt-gutter-md text-center text-label-sm text-pretty text-on-surface-variant">
        By continuing, you agree to Force Pulse&apos;s Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}
