import { Zap } from "lucide-react";
import { OnboardingHeader } from "@/features/onboarding/components/OnboardingHeader";
import { Suspense } from "react";

export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return (
    <>
      <Suspense fallback={null}>
        <OnboardingHeader />
      </Suspense>
      <main className="flex flex-1 flex-col items-center justify-center bg-surface-container-low px-gutter-md py-gutter-xl sm:px-gutter-lg">
        <div className="flex w-full max-w-190 flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs text-center">
            <span className="inline-flex items-center gap-1.5 self-center rounded-full bg-secondary-container px-3 py-1 text-label-sm text-on-secondary-container">
              <Zap className="size-4" aria-hidden />
              One-time onboarding · New account
            </span>
            <h1 className="font-display text-headline-lg-mobile text-balance text-primary sm:text-headline-lg">
              Welcome to Force Pulse! Let’s build your player profile.
            </h1>
            <p className="mx-auto max-w-prose type-body text-on-surface-variant">
              Complete these three quick steps once so organisers can verify your identity and place you in the right
              tournament &amp; auction pools.
            </p>
          </div>

          {children}
        </div>
      </main>
    </>
  );
}
