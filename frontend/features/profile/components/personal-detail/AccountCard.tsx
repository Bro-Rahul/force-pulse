"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { User } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { updateProfile } from "@/features/profile/actions";
import { TextField } from "@/common/components/form/FormField";
import { EditFormActions, ProfileSectionCard } from "@/features/profile/components/ProfileSectionCard";
import { useSaveProfile } from "@/features/profile/hooks/useSaveProfile";
import { accountDetailsValidator, type AccountDetailsValidatorType } from "@/features/profile/validators/profileValidators";

type AccountCardProps = {
  username: string;
  phoneNumber: string;
  /** What is saved, shown until it's being edited. */
  children: React.ReactNode;
};

export function AccountCard({ username, phoneNumber, children }: AccountCardProps) {
  const [editing, setEditing] = useState(false);
  const save = useSaveProfile();
  const {
    control,
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<AccountDetailsValidatorType>({
    resolver: zodResolver(accountDetailsValidator),
    values: { username, phoneNumber },
  });

  const cancel = () => {
    reset();
    setEditing(false);
  };

  const onSubmit = async (data: AccountDetailsValidatorType) => {
    const ok = await save(() => updateProfile(data), "Account details saved");
    if (ok) setEditing(false);
  };

  return (
    <ProfileSectionCard
      title="Personal & account"
      icon={User}
      editLabel="Edit personal and account details"
      onEdit={editing ? undefined : () => setEditing(true)}
    >
      {editing ? (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-gutter-md">
          <Controller
            control={control}
            name="username"
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                label="Username"
                required
                autoComplete="name"
                error={error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="phoneNumber"
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                label="Phone number"
                required
                mono
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                error={error?.message}
              />
            )}
          />
          <p className="text-label-sm text-on-surface-variant">
            Gender and email come from your registration and Google account, so they can’t be changed here.
          </p>
          <EditFormActions onCancel={cancel} saving={isSubmitting} />
        </form>
      ) : (
        children
      )}
    </ProfileSectionCard>
  );
}
