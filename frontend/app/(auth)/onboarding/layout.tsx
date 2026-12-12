import type { Metadata } from "next";
import { OnboardingFooter } from "@/components/onboarding/onboarding-footer";
import { OnboardingHeader } from "@/components/onboarding/onboarding-header";
import { OnboardingIntro } from "@/components/onboarding/onboarding-intro";
import { OnboardingStepper } from "@/components/onboarding/onboarding-stepper";
import { ONBOARDING_COPY } from "@/constants/onboarding";

export const metadata: Metadata = {
  title: ONBOARDING_COPY.metaTitle,
};

/** Shared frame for the three onboarding steps: focused header, intro, stepper, slim footer. */
export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return (
    <div className="flex-1 flex flex-col bg-surface-container-low">
      <OnboardingHeader />
      <main className="flex-1 flex flex-col items-center sm:justify-center px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-gutter-xl">
        <div className="w-full max-w-190 flex flex-col gap-gutter-lg">
          <OnboardingIntro />
          <OnboardingStepper />
          {children}
        </div>
      </main>
      <OnboardingFooter />
    </div>
  );
}
