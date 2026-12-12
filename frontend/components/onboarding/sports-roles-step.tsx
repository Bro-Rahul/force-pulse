"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { FieldError } from "@/components/common/ui/field";
import { Icon } from "@/components/common/ui/icon";
import { ICONS } from "@/constants/icons";
import { ONBOARDING_SPORTS_COPY as COPY, SPORT_ROLES } from "@/constants/onboarding";
import { ROUTES } from "@/constants/routes";
import { SPORT_ICONS, SPORT_LABELS, SPORTS } from "@/constants/sports";
import type { SportSlug } from "@/types/tournament";
import { cn } from "@/utils/cn";
import { sportsRolesSchema, type SportsRolesValues } from "@/validation/onboarding";
import { OnboardingStepForm } from "./onboarding-step-form";

const ROLES_MESSAGE_ID = "ob-roles-message";

/** Step 3: pick a sport tab, toggle playing roles for it, and see a running total. */
export function SportsRolesStep() {
  const [activeSport, setActiveSport] = useState<SportSlug>(SPORTS[0]);
  const { update } = useSession();

  const form = useForm<SportsRolesValues>({
    resolver: zodResolver(sportsRolesSchema),
    defaultValues: { roles: {} },
  });
  const picked = useWatch({ control: form.control, name: "roles" });
  const rolesError = form.formState.errors.roles;

  const activeRoles = picked[activeSport] ?? [];
  const sportsWithRoles = Object.values(picked).filter((roles) => roles && roles.length > 0);
  const roleCount = sportsWithRoles.reduce((total, roles) => total + (roles?.length ?? 0), 0);

  function toggleRole(role: string) {
    const roles = picked[activeSport] ?? [];
    const next = roles.includes(role) ? roles.filter((r) => r !== role) : [...roles, role];
    // After the first submit, re-check on every change so the error clears as soon as a role is picked.
    form.setValue("roles", { ...picked, [activeSport]: next }, { shouldValidate: form.formState.isSubmitted });
  }

  return (
    <OnboardingStepForm
      form={form}
      step={3}
      title={COPY.title}
      description={COPY.description}
      backHref={ROUTES.ONBOARDING.LOCATION_CONTACT}
      nextHref={ROUTES.HOME}
      // Marks the session as onboarded so the proxy stops sending this user to onboarding.
      onComplete={async () => {
        const updated = await update({ profileCreated: true });
        if (!updated?.user.profileCreated) throw new Error("Could not update the session");
      }}
      submitLabel={COPY.submit}
      submitVariant="secondary"
      submitIcon={ICONS.checkCircle}
    >
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-on-surface-variant">{COPY.chooseSport}</span>
        <div role="group" aria-label={COPY.chooseSport} className="flex flex-wrap gap-gutter-sm">
          {SPORTS.map((sport) => {
            const count = picked[sport]?.length ?? 0;
            return (
              <button
                key={sport}
                type="button"
                aria-pressed={sport === activeSport}
                onClick={() => setActiveSport(sport)}
                className="chip"
              >
                <Icon name={SPORT_ICONS[sport]} size={16} />
                {SPORT_LABELS[sport]}
                {count > 0 && (
                  <span className="font-mono text-label-sm tabular-nums rounded-full bg-secondary-container text-on-secondary-container px-1.5">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-on-surface-variant">
          {COPY.chooseRoles(SPORT_LABELS[activeSport])}
        </span>
        <div
          role="group"
          aria-label={COPY.chooseRoles(SPORT_LABELS[activeSport])}
          aria-describedby={rolesError ? ROLES_MESSAGE_ID : undefined}
          className="flex flex-wrap gap-gutter-sm"
        >
          {SPORT_ROLES[activeSport].map((role) => {
            const on = activeRoles.includes(role);
            return (
              <button
                key={role}
                type="button"
                aria-pressed={on}
                onClick={() => toggleRole(role)}
                // Selected roles are gold, not the chip's default green.
                className={cn(
                  "chip",
                  "aria-pressed:border-secondary-container aria-pressed:bg-secondary-container aria-pressed:text-on-secondary-container",
                )}
              >
                {on && <Icon name={ICONS.check} size={16} />}
                {role}
              </button>
            );
          })}
        </div>
        {rolesError && <FieldError id={ROLES_MESSAGE_ID} errors={[rolesError]} className="mt-gutter-xs" />}
      </div>

      <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <span aria-live="polite" className="font-label text-label-sm text-on-surface-variant tabular-nums">
          {COPY.summary(roleCount, sportsWithRoles.length)}
        </span>
        <span className="font-label text-label-sm text-primary">{COPY.editLater}</span>
      </div>
    </OnboardingStepForm>
  );
}
