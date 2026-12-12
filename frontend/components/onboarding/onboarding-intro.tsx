import { Icon } from "@/components/common/ui/icon";
import { ICONS } from "@/constants/icons";
import { ONBOARDING_COPY } from "@/constants/onboarding";

/** Welcome badge, heading and one-line explanation above the steps. */
export function OnboardingIntro() {
  return (
    <div className="flex flex-col gap-gutter-sm sm:gap-gutter-xs text-center">
      <span className="badge self-center text-center px-3 py-1 bg-secondary-container text-on-secondary-container">
        <Icon name={ICONS.bolt} size={16} />
        {ONBOARDING_COPY.badge}
      </span>
      <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary text-balance">
        {ONBOARDING_COPY.title}
      </h1>
      <p className="text-body-md text-on-surface-variant max-w-prose mx-auto text-pretty">
        {ONBOARDING_COPY.description}
      </p>
    </div>
  );
}
