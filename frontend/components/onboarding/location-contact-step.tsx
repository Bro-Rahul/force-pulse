"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ONBOARDING_LOCATION_COPY as COPY } from "@/constants/onboarding";
import { ROUTES } from "@/constants/routes";
import {
  locationContactSchema,
  type LocationContactInput,
  type LocationContactValues,
} from "@/validation/onboarding";
import { OnboardingStepForm } from "./onboarding-step-form";
import { TextField } from "./text-field";

/** Step 2: city, state, pincode and a guardian / emergency number. */
export function LocationContactStep() {
  const form = useForm<LocationContactInput, unknown, LocationContactValues>({
    resolver: zodResolver(locationContactSchema),
    mode: "onTouched",
    defaultValues: { city: "", state: "", pincode: "", guardianContact: "" },
  });

  return (
    <OnboardingStepForm
      form={form}
      step={2}
      title={COPY.title}
      description={COPY.description}
      backHref={ROUTES.ONBOARDING.PERSONAL_INFO}
      nextHref={ROUTES.ONBOARDING.SPORTS_ROLES}
      submitLabel={COPY.next}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-gutter-md items-start">
        <TextField
          control={form.control}
          name="city"
          id="ob-city"
          label={COPY.cityLabel}
          autoComplete="address-level2"
          placeholder={COPY.cityPlaceholder}
        />
        <TextField
          control={form.control}
          name="state"
          id="ob-state"
          label={COPY.stateLabel}
          autoComplete="address-level1"
          placeholder={COPY.statePlaceholder}
        />
        <TextField
          control={form.control}
          name="pincode"
          id="ob-pincode"
          label={COPY.pincodeLabel}
          className="sm:col-span-2 md:col-span-1"
          mono
          inputMode="numeric"
          maxLength={6}
          autoComplete="postal-code"
          placeholder={COPY.pincodePlaceholder}
        />
      </div>

      <TextField
        control={form.control}
        name="guardianContact"
        id="ob-guardian"
        label={COPY.guardianLabel}
        hint={COPY.guardianHint}
        type="tel"
        autoComplete="tel"
        placeholder={COPY.guardianPlaceholder}
      />
    </OnboardingStepForm>
  );
}
