"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { completeOnboarding } from "@/features/onboarding/actions";
import { Button, buttonVariants } from "@/common/components/ui/button";
import { StepPanelFooter } from "@/features/onboarding/components/StepPanel";
import { FieldError } from "@/common/components/form/FormField";
import { RoleGroup } from "@/common/components/RoleGroup";
import { sportIcon } from "@/common/lib/sportIcon";
import { ROUTES } from "@/common/constants/routes";
import useOnBoarding from "@/features/onboarding/hooks/useOnBoarding";
import { keepKnownPicks, toOnboardingRequest } from "@/features/onboarding/services/onboarding.service";
import { toggleRole } from "@/common/services/sportsRoles.service";
import type { SportsRoleNode } from "@/common/types/SportsRolesTypes";
import {
  locationAndContactValidator,
  personalInfoValidator,
  sportsAndRolesFormValidator,
  type SportsAndRolesFormValidatorType,
} from "@/features/onboarding/validators/onboardingValidators";

/** Step 3 — sport chips (the API's root rows), then that sport's roles. Picking a role with sub-roles reveals them. */
export function SportsRolesForm({ sports }: { sports: SportsRoleNode[] }) {
  const router = useRouter();
  const { update } = useSession();
  const setSportsAndRoles = useOnBoarding((state) => state.setSportsAndRoles);
  const resetOnBoarding = useOnBoarding((state) => state.resetOnBoarding);
  const [activeSportId, setActiveSportId] = useState(sports[0]?.id);
  /** Stays true from a successful submit until the redirect, so the button can't be pressed twice. */
  const [completed, setCompleted] = useState(false);

  const {
    control,
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<SportsAndRolesFormValidatorType>({
    resolver: zodResolver(sportsAndRolesFormValidator),
    defaultValues: { sports: [] },
  });

  // Restore saved picks once the persisted store has hydrated.
  useEffect(() => {
    const setValues = () => {
      const { sportsAndRolesDetails } = useOnBoarding.getState();
      reset({ sports: keepKnownPicks(sportsAndRolesDetails, sports) });
    };
    if (useOnBoarding.persist.hasHydrated()) {
      setValues();
      return;
    }
    return useOnBoarding.persist.onFinishHydration(setValues);
  }, [reset, sports]);

  const onSubmit = async ({ sports: picked }: SportsAndRolesFormValidatorType) => {
    setSportsAndRoles(picked);

    // Steps 1 and 2 live in localStorage; make sure they're still complete before sending.
    const { personalDetails, locationDetails } = useOnBoarding.getState();
    const personal = personalInfoValidator.safeParse(personalDetails);
    if (!personal.success) {
      toast.error("Finish your personal details first");
      router.push(ROUTES.onboarding.personalInfo);
      return;
    }
    const location = locationAndContactValidator.safeParse(locationDetails);
    if (!location.success) {
      toast.error("Finish your location and contact details first");
      router.push(ROUTES.onboarding.locationContact);
      return;
    }

    const result = await completeOnboarding(toOnboardingRequest(personal.data, location.data, picked));
    if (!result.ok) {
      toast.error(result.message, { duration: 6000 });
      // Picks stay in localStorage, so after signing in again the form is still filled in.
      if (result.code === "SESSION_EXPIRED") await signOut({ callbackUrl: ROUTES.login });
      return;
    }

    setCompleted(true);
    // Runs the `jwt` callback with trigger "update", which sets profileCreated: true in the session cookie,
    // so the proxy stops sending this user back to /onboarding.
    await update({ profileCreated: true });
    resetOnBoarding();
    toast.success("Profile complete. Welcome to Force Pulse!", { duration: 5000 });
    router.replace(ROUTES.home);
    router.refresh();
  };

  const activeSport = sports.find((s) => s.id === activeSportId);

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-gutter-lg">
      <Controller
        control={control}
        name="sports"
        render={({ field: { value: picked, onChange }, fieldState: { error } }) => {
          const pickedInSport = picked.find((s) => s.sportId === activeSportId)?.roles ?? [];
          const rolesCount = picked.reduce((n, s) => n + s.roles.length, 0);

          return (
            <>
              {sports.length === 0 ? (
                <p className="rounded-xl bg-surface-container-low p-gutter-md type-body text-on-surface-variant">
                  No sports are available yet. Check back soon.
                </p>
              ) : (
                <>
                  <div className="flex flex-col gap-1.5">
                    <span id="choose-sport" className="type-label text-on-surface">
                      Sport *
                    </span>
                    <div role="group" aria-labelledby="choose-sport" className="flex flex-wrap gap-gutter-sm">
                      {sports.map((s) => {
                        const Icon = sportIcon(s.name);
                        return (
                          <Button
                            key={s.id}
                            type="button"
                            aria-pressed={s.id === activeSportId}
                            onClick={() => setActiveSportId(s.id)}
                            className="chip gap-1.5 capitalize"
                          >
                            <Icon className="size-4" aria-hidden />
                            {s.name}
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  {activeSport && (
                    <div className="flex flex-col gap-1.5">
                      <span id="choose-roles" className="type-label text-on-surface">
                        Playing roles for <span className="capitalize">{activeSport.name}</span> *
                      </span>
                      {activeSport.children.length === 0 ? (
                        <p className="text-label-sm text-on-surface-variant">No roles listed for this sport yet.</p>
                      ) : (
                        <RoleGroup
                          roles={activeSport.children}
                          picked={pickedInSport}
                          onToggle={(role) => onChange(toggleRole(picked, activeSport.id, role))}
                          labelledBy="choose-roles"
                        />
                      )}
                      <span className="text-label-sm text-on-surface-variant">
                        Pick a sport above to add roles in more than one sport
                      </span>
                    </div>
                  )}
                </>
              )}

              <div className="flex flex-col justify-between gap-gutter-xs rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md sm:flex-row sm:items-center">
                <span className="text-label-sm tabular-nums text-on-surface-variant" aria-live="polite">
                  {rolesCount} {rolesCount === 1 ? "role" : "roles"} selected across {picked.length}{" "}
                  {picked.length === 1 ? "sport" : "sports"}
                </span>
                <span className="text-label-sm text-primary">You can edit these anytime in your profile</span>
              </div>

              <FieldError error={error?.message ?? error?.root?.message} />
            </>
          );
        }}
      />

      <StepPanelFooter>
        <Link href={ROUTES.onboarding.locationContact} className={buttonVariants({ variant: "outline" })}>
          <ArrowLeft data-icon="inline-start" aria-hidden />
          Back
        </Link>
        <div className="flex items-center gap-gutter-md">
          <span className="hidden text-label-sm text-on-surface-variant sm:inline">Step 3 of 3</span>
          <Button type="submit" variant="secondary" disabled={isSubmitting || completed} className="px-gutter-lg">
            <CircleCheck data-icon="inline-start" aria-hidden />
            Complete profile &amp; continue
          </Button>
        </div>
      </StepPanelFooter>
    </form>
  );
}
