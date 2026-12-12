"use client";

import { usePathname } from "next/navigation";
import { Icon } from "@/components/common/ui/icon";
import { ICONS } from "@/constants/icons";
import { ONBOARDING_COPY, ONBOARDING_STEPS } from "@/constants/onboarding";
import { cn } from "@/utils/cn";

/**
 * The 3-step progress indicator. Display only: steps are not clickable, so users
 * move between them with each step's Continue / Back buttons.
 * The current step is highlighted and earlier steps show a check.
 */
export function OnboardingStepper() {
  const pathname = usePathname();
  const currentIndex = ONBOARDING_STEPS.findIndex((step) => step.href === pathname);

  return (
    <ol aria-label={ONBOARDING_COPY.stepsNavLabel} className="grid grid-cols-3 gap-gutter-sm">
      {ONBOARDING_STEPS.map((step, index) => {
        const active = index === currentIndex;
        const done = index < currentIndex;
        return (
          <li
            key={step.href}
            aria-current={active ? "step" : undefined}
            className={cn(
              "h-full p-gutter-sm sm:p-gutter-md rounded-md bg-surface-container-lowest select-none",
              "flex flex-col sm:flex-row items-center text-center sm:text-left gap-gutter-xs sm:gap-gutter-sm",
              active ? "border-2 border-primary" : "border border-outline-variant",
            )}
          >
            <span
              className={cn(
                "size-8 rounded-full font-mono text-mono-md tabular-nums flex items-center justify-center shrink-0",
                active && "bg-primary text-on-primary",
                done && "bg-primary-container text-on-primary-container",
                !active && !done && "bg-surface-variant text-on-surface-variant",
              )}
            >
              {done ? <Icon name={ICONS.check} size={18} label={ONBOARDING_COPY.stepDone} /> : step.number}
            </span>
            <span className="flex flex-col min-w-0">
              <span
                className={cn(
                  "hidden sm:block font-label text-label-sm",
                  active ? "text-primary" : "text-on-surface-variant",
                )}
              >
                {`${ONBOARDING_COPY.stepPrefix} ${step.number}`}
              </span>
              {/* Phones get the label only, in a smaller size, under the number. */}
              <span className="font-label text-label-sm sm:font-title sm:text-title-md text-on-surface text-balance">
                {step.label}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
