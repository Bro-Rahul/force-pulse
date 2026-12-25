"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { updateProfile } from "@/features/profile/actions";
import { TextField } from "@/common/components/form/FormField";
import { EditFormActions, ProfileSectionCard } from "@/features/profile/components/ProfileSectionCard";
import { useSaveProfile } from "@/features/profile/hooks/useSaveProfile";
import { locationDetailsValidator, type LocationDetailsValidatorType } from "@/features/profile/validators/profileValidators";

type LocationCardProps = LocationDetailsValidatorType & {
  /** What is saved, shown until it's being edited. */
  children: React.ReactNode;
};

export function LocationCard({ city, state, pincode, children }: LocationCardProps) {
  const [editing, setEditing] = useState(false);
  const save = useSaveProfile();
  const {
    control,
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LocationDetailsValidatorType>({
    resolver: zodResolver(locationDetailsValidator),
    values: { city, state, pincode },
  });

  const cancel = () => {
    reset();
    setEditing(false);
  };

  const onSubmit = async (data: LocationDetailsValidatorType) => {
    const ok = await save(() => updateProfile({ locationDetail: data }), "Location saved");
    if (ok) setEditing(false);
  };

  return (
    <ProfileSectionCard
      title="Location"
      icon={MapPin}
      editLabel="Edit location details"
      onEdit={editing ? undefined : () => setEditing(true)}
    >
      {editing ? (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <Controller
              control={control}
              name="city"
              render={({ field, fieldState: { error } }) => (
                <TextField
                  {...field}
                  label="City"
                  required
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
                  {...field}
                  label="State"
                  required
                  autoComplete="address-level1"
                  error={error?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="pincode"
              render={({ field, fieldState: { error } }) => (
                <TextField
                  {...field}
                  label="Pincode"
                  required
                  mono
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="postal-code"
                  error={error?.message}
                />
              )}
            />
          </div>
          <EditFormActions onCancel={cancel} saving={isSubmitting} />
        </form>
      ) : (
        children
      )}
    </ProfileSectionCard>
  );
}
