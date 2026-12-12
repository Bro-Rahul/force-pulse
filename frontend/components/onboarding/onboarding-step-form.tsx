"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";
import toast from "react-hot-toast";
import { Button, buttonVariants } from "@/components/common/ui/button";
import { Icon } from "@/components/common/ui/icon";
import { ICONS } from "@/constants/icons";
import { ONBOARDING_COPY } from "@/constants/onboarding";
import { cn } from "@/utils/cn";

type OnboardingStepFormProps<TInput extends FieldValues, TValues extends FieldValues> = {
  /** The step's react-hook-form instance. Its resolver decides which inline errors show. */
  form: UseFormReturn<TInput, unknown, TValues>;
  step: number;
  title: string;
  description: string;
  /** Optional element shown to the right of the title, e.g. a role tag. */
  aside?: ReactNode;
  /** Previous step. Leave unset on the first step. */
  backHref?: string;
  /** Where the submit button goes once every field is valid. */
  nextHref: string;
  submitLabel: string;
  /** "primary" (green, default) for Continue, "secondary" (gold) for the final step. */
  submitVariant?: "primary" | "secondary";
  submitIcon?: string;
  /** Runs with the validated values before moving to `nextHref`, e.g. to save the step. Throw to stay on the step. */
  onComplete?: (values: TValues) => Promise<void> | void;
  children: ReactNode;
};

/**
 * The white card every onboarding step renders in: header, fields, and a Back / Continue bar.
 * Submitting validates the step (errors show inline under each field and the first invalid
 * field gets focus), then runs `onComplete` and moves to `nextHref`.
 */
export function OnboardingStepForm<TInput extends FieldValues, TValues extends FieldValues>({
  form,
  step,
  title,
  description,
  aside,
  backHref,
  nextHref,
  submitLabel,
  submitVariant = "primary",
  submitIcon,
  onComplete,
  children,
}: OnboardingStepFormProps<TInput, TValues>) {
  const router = useRouter();
  const [navigating, setNavigating] = useState(false);
  const pending = form.formState.isSubmitting || navigating;

  async function handleValid(values: TValues) {
    try {
      await onComplete?.(values);
    } catch {
      toast.error(ONBOARDING_COPY.submitError);
      return;
    }
    setNavigating(true);
    router.push(nextHref);
    // Re-run the proxy and server components with the updated session cookie.
    router.refresh();
  }

  return (
    <form
      // noValidate: react-hook-form + zod show errors inline instead of the browser's popups.
      noValidate
      onSubmit={form.handleSubmit(handleValid)}
      className="rounded-lg sm:rounded-xl bg-surface-container-lowest border border-outline-variant shadow-sm p-gutter-md sm:p-gutter-xl flex flex-col gap-gutter-lg"
    >
      <div className="flex items-start sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="min-w-0">
          <h2 className="font-title text-title-lg text-on-surface">{title}</h2>
          <p className="font-label text-label-sm text-on-surface-variant">{description}</p>
        </div>
        {aside}
      </div>

      {children}

      <div className="pt-gutter-md border-t border-outline-variant flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md">
        {backHref ? (
          <Link
            href={backHref}
            className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto px-gutter-md text-on-surface")}
          >
            <Icon name={ICONS.arrowBack} size={18} />
            {ONBOARDING_COPY.back}
          </Link>
        ) : (
          <span className="font-label text-label-sm text-on-surface-variant text-center sm:text-left">
            {ONBOARDING_COPY.stepOf(step)}
          </span>
        )}
        <Button
          type="submit"
          variant={submitVariant === "secondary" ? "secondary" : "default"}
          disabled={pending}
          aria-busy={pending}
          // Long labels may wrap on phones, so let the height grow past the default 40px.
          className="w-full sm:w-auto h-auto min-h-10 py-2.5 whitespace-normal text-center"
        >
          {submitVariant === "secondary" && submitIcon && <Icon name={submitIcon} size={18} />}
          {submitLabel}
          {submitVariant === "primary" && <Icon name={submitIcon ?? ICONS.arrowForward} size={18} />}
        </Button>
      </div>
    </form>
  );
}
