"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { completeOnboarding } from "@/app/(auth)/onboarding/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { StepPanel, StepPanelFooter } from "@/components/onboarding/StepPanel";
import { RoleGroup } from "@/components/sportsRoles/RoleGroup";
import { sportIcon } from "@/lib/sportIcon";
import { ROUTES } from "@/constants/routes";
import useOnBoarding from "@/context/useOnBoardingContext";
import { descendantIds, pickedToIds, toggleRole } from "@/lib/sportsRolesTree";
import type { OnboardingRequestType } from "@/types/onboarding/OnboardingRequestType";
import type { SportsRoleNode } from "@/types/sportsAndRolesTypes";
import {
  locationAndContactValidator,
  personalInfoValidator,
  sportsAndRolesFormValidator,
  type SportsAndRolesFormValidatorType,
  type SportsAndRolesValidatorType,
} from "@/validators/onBoardingValidators";

type Picked = SportsAndRolesValidatorType;

/** Keeps only saved picks that still exist in the API's tree (older saves in another shape are dropped). */
function keepKnown(saved: unknown, sports: SportsRoleNode[]): Picked {
  if (!Array.isArray(saved)) return [];
  return saved.flatMap((entry) => {
    const sport = sports.find((s) => s.id === entry?.sportId);
    if (!sport || !Array.isArray(entry.roles)) return [];
    const known = descendantIds(sport);
    const kept = (entry.roles as unknown[]).filter((id): id is number => known.includes(id as number));
    return kept.length ? [{ sportId: sport.id, roles: kept }] : [];
  });
}

/** `yyyy-mm-dd` in local time (toISOString would shift the day for timezones ahead of UTC). */
const toIsoDate = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");

/** Step 3 — sport chips (the API's root rows), then that sport's roles. Picking a role with sub-roles reveals them. */
export function SportsRolesStep({ sports }: { sports: SportsRoleNode[] }) {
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
      reset({ sports: keepKnown(sportsAndRolesDetails, sports) });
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

    const payload: OnboardingRequestType = {
      personalDetail: {
        username: personal.data.username.trim(),
        dateOfBirth: toIsoDate(personal.data.dateOfBirth),
        // Backend enum is upper-case (MALE / FEMALE / OTHER).
        gender: personal.data.gender.toUpperCase(),
      },
      locationDetail: {
        city: location.data.city.trim(),
        state: location.data.state.trim(),
        pinCode: location.data.pinCode.trim(),
        phoneNumber: location.data.contact.trim(),
        guardianContact: location.data.minor ? location.data.guardianContact.trim() : undefined,
      },
      // The sport itself plus every picked role / sub-role.
      playerSportsRolesIds: pickedToIds(picked),
    };

    const result = await completeOnboarding(payload);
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
    <StepPanel
      title="Select Your Sports & Playing Roles"
      description="Choose one or more sports and your preferred roles for player auctions"
    >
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

                {error && (
                  <span role="alert" className="-mt-gutter-sm text-label-sm text-error">
                    {error.message ?? error.root?.message}
                  </span>
                )}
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
    </StepPanel>
  );
}
