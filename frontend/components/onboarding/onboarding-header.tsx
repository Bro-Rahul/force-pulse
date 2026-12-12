import Link from "next/link";
import { LogoMark } from "@/components/common/ui/logo";
import { ONBOARDING_COPY } from "@/constants/onboarding";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { OnboardingAccountChip } from "./onboarding-account-chip";

/** Focused header for onboarding: brand on the left, signed-in Google account on the right, no app nav. */
export function OnboardingHeader() {
  return (
    <header className="bg-surface-container-lowest border-b border-outline-variant">
      <div className="container-page h-16 sm:h-20 flex items-center justify-between gap-gutter-lg">
        <Link href={ROUTES.HOME} className="flex items-center gap-gutter-sm min-w-0 rounded focus-ring">
          <LogoMark className="size-9 sm:size-11" />
          <span className="flex flex-col min-w-0">
            <span className="font-headline text-title-lg sm:text-headline-md text-primary leading-none">{SITE.name}</span>
            <span className="font-label text-label-sm text-on-surface-variant truncate">
              {ONBOARDING_COPY.headerSubtitle}
            </span>
          </span>
        </Link>
        <OnboardingAccountChip />
      </div>
    </header>
  );
}
