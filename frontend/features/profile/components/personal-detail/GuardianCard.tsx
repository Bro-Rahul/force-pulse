"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { PhoneCall } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { updateProfile } from "@/features/profile/actions";
import { TextField } from "@/common/components/form/FormField";
import { EditFormActions, ProfileSectionCard } from "@/features/profile/components/ProfileSectionCard";
import { useSaveProfile } from "@/features/profile/hooks/useSaveProfile";
import { guardianContactValidator, type GuardianContactValidatorType } from "@/features/profile/validators/profileValidators";

type GuardianCardProps = GuardianContactValidatorType & {
  /** What is saved, shown until it's being edited. */
  children: React.ReactNode;
};

export function GuardianCard({ guardianContact, children }: GuardianCardProps) {
  const [editing, setEditing] = useState(false);
  const save = useSaveProfile();
  const {
    control,
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<GuardianContactValidatorType>({
    resolver: zodResolver(guardianContactValidator),
    values: { guardianContact },
  });

  const cancel = () => {
    reset();
    setEditing(false);
  };

  const onSubmit = async (data: GuardianContactValidatorType) => {
    const ok = await save(() => updateProfile(data), "Guardian contact saved");
    if (ok) setEditing(false);
  };

  return (
    <ProfileSectionCard
      title="Guardian contact"
      icon={PhoneCall}
      editLabel="Edit guardian contact"
      onEdit={editing ? undefined : () => setEditing(true)}
    >
      {editing ? (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-gutter-md">
          <Controller
            control={control}
            name="guardianContact"
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                label="Guardian contact number"
                required
                mono
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                hint="Required for players under 18"
                error={error?.message}
              />
            )}
          />
          <EditFormActions onCancel={cancel} saving={isSubmitting} />
        </form>
      ) : (
        children
      )}
    </ProfileSectionCard>
  );
}
