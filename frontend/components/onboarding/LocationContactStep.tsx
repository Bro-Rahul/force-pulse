"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, buttonVariants } from "@/components/ui/button";
import { TextField } from "@/components/onboarding/FormField";
import { StepPanel, StepPanelFooter } from "@/components/onboarding/StepPanel";
import { ROUTES } from "@/constants/routes";
import useOnBoarding from "@/context/useOnBoardingContext";
import { locationAndContactValidator, type LocationAndContactValidatorType } from "@/validators/onBoardingValidators";

/** Step 2 — city, state, pincode and contact numbers. */
export function LocationContactStep() {
  const router = useRouter();
  const setLocationsDetails = useOnBoarding((state) => state.setLocationsDetails);
  const {
    control,
    watch,
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LocationAndContactValidatorType>({
    resolver: zodResolver(locationAndContactValidator),
    shouldUnregister: false,
    defaultValues: {
      city: "",
      state: "",
      pinCode: "",
      contact: "",
      guardianContact: "",
      minor: false,
    },

  });
  const isMinor = watch("minor");

  // Restore saved values once the persisted store has hydrated.
  useEffect(() => {
    const setValues = () => {
      const { locationDetails, personalDetails } = useOnBoarding.getState();
      const today = new Date();
      const age = today.getFullYear() - personalDetails.dateOfBirth.getFullYear();
      reset({ ...locationDetails, minor: age < 18 });
    };
    if (useOnBoarding.persist.hasHydrated()) {
      setValues();
      return;
    }
    return useOnBoarding.persist.onFinishHydration(setValues);
  }, [reset]);

  const onSubmit = (data: LocationAndContactValidatorType) => {
    setLocationsDetails(data);
    router.push(ROUTES.onboarding.sportsRoles);
  };

  return (
    <StepPanel
      title="Location & Guardian Contact"
      description="Helps match you with nearby city leagues and provides an emergency match-day contact"
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-gutter-lg">
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
          <Controller
            control={control}
            name="city"
            render={({ field, fieldState: { error } }) => (
              <TextField
                label="City"
                {...field}
                required
                placeholder="e.g. Mumbai"
                autoComplete="address-level2"
                error={error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="state"
            render={({ field, fieldState: { error } }) => (
              <TextField
                label="State"
                {...field}
                required
                placeholder="e.g. Maharashtra"
                autoComplete="address-level1"
                error={error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="pinCode"
            render={({ field, fieldState: { error } }) => (
              <TextField
                label="Pincode"
                {...field}
                required
                mono
                inputMode="numeric"
                placeholder="e.g. 400090"
                autoComplete="postal-code"
                error={error?.message}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <Controller
            control={control}
            name="contact"
            render={({ field, fieldState: { error } }) => (
              <TextField
                label="Contact number"
                {...field}
                required
                mono
                type="tel"
                placeholder="+91 98204 51290"
                autoComplete="tel"
                error={error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="guardianContact"
            render={({ field, fieldState: { error } }) => (
              <>
                {isMinor && (
                  <TextField
                    label="Guardian / emergency number"
                    {...field}
                    required
                    mono
                    type="tel"
                    placeholder="+91 98204 51290"
                    autoComplete="tel"
                    hint="Guardian contact number for age below 18"
                    error={error?.message}
                  />
                )}
              </>
            )}
          />
        </div>

        <StepPanelFooter>
          <Link href={ROUTES.onboarding.personalInfo} className={buttonVariants({ variant: "outline" })}>
            <ArrowLeft data-icon="inline-start" aria-hidden />
            Back
          </Link>
          <div className="flex items-center gap-gutter-md">
            <span className="hidden text-label-sm text-on-surface-variant sm:inline">Step 2 of 3</span>
            <Button type="submit" disabled={isSubmitting} className="px-gutter-lg">
              Continue to sports
              <ArrowRight data-icon="inline-end" aria-hidden />
            </Button>
          </div>
        </StepPanelFooter>
      </form>
    </StepPanel>
  );
}
