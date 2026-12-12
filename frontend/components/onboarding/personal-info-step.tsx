"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Avatar } from "@/components/common/ui/avatar";
import { Field, FieldError, FieldLabel } from "@/components/common/ui/field";
import { Icon } from "@/components/common/ui/icon";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/common/ui/select";
import { ICONS } from "@/constants/icons";
import { GENDER_ITEMS, ONBOARDING_PERSONAL_COPY as COPY } from "@/constants/onboarding";
import { ROUTES } from "@/constants/routes";
import {
  personalInfoSchema,
  type PersonalInfoInput,
  type PersonalInfoValues,
} from "@/validation/onboarding";
import { OnboardingStepForm } from "./onboarding-step-form";
import { TextField } from "./text-field";

/** Step 1: linked Google account summary, then name, date of birth and gender. */
export function PersonalInfoStep() {
  const { data: session } = useSession();
  const user = session?.user;

  const form = useForm<PersonalInfoInput, unknown, PersonalInfoValues>({
    resolver: zodResolver(personalInfoSchema),
    // Errors show once a field loses focus (or on Continue), then update as the user types.
    mode: "onTouched",
    defaultValues: { username: "", dateOfBirth: "", gender: null },
  });

  // The session loads after the first render: prefill the name once, unless the user already typed one.
  const googleName = user?.name;
  useEffect(() => {
    if (googleName && !form.getValues("username")) form.setValue("username", googleName);
  }, [googleName, form]);

  return (
    <OnboardingStepForm
      form={form}
      step={1}
      title={COPY.title}
      description={COPY.description}
      aside={
        <span className="shrink-0 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-surface-variant text-primary font-mono text-mono-md">
          {COPY.roleTag}
        </span>
      }
      nextHref={ROUTES.ONBOARDING.LOCATION_CONTACT}
      submitLabel={COPY.next}
    >
      <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <Avatar src={user?.image} name={user?.name ?? user?.email} size="lg" className="border-2 border-primary" />
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-sm text-on-surface-variant">{COPY.googleAccount}</span>
            <span className="text-body-md font-medium text-on-surface truncate">{user?.email ?? "—"}</span>
          </div>
        </div>
        <span className="badge self-start sm:self-center px-3 py-1 bg-success text-on-success">
          <Icon name={ICONS.checkCircle} size={14} />
          {COPY.verified}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-gutter-md items-start">
        <TextField
          control={form.control}
          name="username"
          id="ob-username"
          label={COPY.nameLabel}
          className="sm:col-span-2 md:col-span-1"
          autoComplete="name"
          placeholder={COPY.namePlaceholder}
        />

        <TextField
          control={form.control}
          name="dateOfBirth"
          id="ob-dob"
          label={COPY.dobLabel}
          type="date"
          autoComplete="bday"
        />

        <Controller
          control={form.control}
          name="gender"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="ob-gender">{COPY.genderLabel}</FieldLabel>
              <Select
                name={field.name}
                items={GENDER_ITEMS}
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  field.onBlur();
                }}
                onOpenChange={(open) => {
                  if (!open) field.onBlur();
                }}
              >
                <SelectTrigger
                  id="ob-gender"
                  ref={field.ref}
                  aria-invalid={fieldState.invalid || undefined}
                  aria-describedby={fieldState.invalid ? "ob-gender-message" : undefined}
                >
                  <SelectValue placeholder={COPY.genderPlaceholder} />
                </SelectTrigger>
                <SelectContent>
                  {GENDER_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError id="ob-gender-message" errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </OnboardingStepForm>
  );
}
