import { ONBOARDING_STEPS, type OnboardingStepId } from "@/features/onboarding/constants/onboarding";

/** Progress indicator only — not clickable. Users move between steps with the form's Continue / Back buttons. */
export function OnboardingStepper({ current }: { current: OnboardingStepId }) {
  return (
    <ol aria-label="Onboarding progress" className="grid grid-cols-3 gap-gutter-sm">
      {ONBOARDING_STEPS.map((step) => {
        const active = step.id === current;
        return (
          <li
            key={step.id}
            aria-current={active ? "step" : undefined}
            className="group flex h-full w-full flex-col items-start gap-gutter-sm rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-sm aria-[current=step]:border-primary aria-[current=step]:ring-1 aria-[current=step]:ring-primary sm:flex-row sm:items-center sm:p-gutter-md"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-variant type-mono text-on-surface-variant group-aria-[current=step]:bg-primary group-aria-[current=step]:text-on-primary">
              {step.id}
            </span>
            <span className="flex flex-col">
              <span className="text-label-sm text-on-surface-variant group-aria-[current=step]:text-primary">
                Step {step.id}
              </span>
              <span className="type-title-md text-on-surface">{step.label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
