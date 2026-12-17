"use client";

import { useState } from "react";
import { Link2, MapPin, PhoneCall, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProfile } from "@/app/(root)/profile/actions";
import { TextField } from "@/components/onboarding/FormField";
import { DetailItem, EditFormActions, ProfileSectionCard } from "@/components/profile/ProfileSectionCard";
import { useSaveProfile } from "@/hooks/useSaveProfile";
import type { UserProfileType } from "@/types/profile/UserProfileType";
import {
  accountDetailsValidator,
  guardianContactValidator,
  locationDetailsValidator,
  type AccountDetailsValidatorType,
  type GuardianContactValidatorType,
  type LocationDetailsValidatorType,
} from "@/validators/profileValidators";

const FORM = "flex flex-col gap-gutter-md bg-surface-container-low p-gutter-lg";

/** The three Stitch "Personal details" cards: account, location and guardian contact, each editable on its own. */
export function PersonalDetailCards({ profile }: { profile: UserProfileType }) {
  return (
    <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
      <AccountCard profile={profile} />
      <LocationCard profile={profile} />
      <GuardianCard profile={profile} />
    </div>
  );
}

function AccountCard({ profile }: { profile: UserProfileType }) {
  const account = profile.accountDetails;
  const [editing, setEditing] = useState(false);
  const save = useSaveProfile();
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AccountDetailsValidatorType>({
    resolver: zodResolver(accountDetailsValidator),
    values: { username: account?.username ?? "", phoneNumber: account?.phoneNumber ?? "" },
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
        <form noValidate onSubmit={handleSubmit(onSubmit)} className={FORM}>
          <TextField label="Username" required autoComplete="name" error={errors.username?.message} {...register("username")} />
          <TextField
            label="Phone number"
            required
            mono
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            error={errors.phoneNumber?.message}
            {...register("phoneNumber")}
          />
          <p className="text-label-sm text-on-surface-variant">
            Gender and email come from your registration and Google account, so they can’t be changed here.
          </p>
          <EditFormActions onCancel={cancel} saving={isSubmitting} />
        </form>
      ) : (
        <dl className="grid grid-cols-1 gap-gutter-md p-gutter-lg sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <DetailItem label="Username" value={account?.username} />
          <DetailItem label="Gender" value={account?.gender && <span className="capitalize">{account.gender.toLowerCase()}</span>} />
          <div className="flex min-w-0 flex-col gap-0.5 sm:col-span-2 lg:col-span-1 xl:col-span-2">
            <dt className="text-label-sm text-on-surface-variant">Email (Google account)</dt>
            <dd className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="min-w-0 break-all type-body font-medium text-on-surface">{account?.email}</span>
              <span className="badge badge-sport gap-1">
                <Link2 className="size-3.5" aria-hidden />
                Google linked
              </span>
            </dd>
          </div>
          <DetailItem label="User role" value={account?.userRole && <span className="text-primary">{account.userRole}</span>} mono />
          <DetailItem label="Phone number" value={account?.phoneNumber} mono />
        </dl>
      )}
    </ProfileSectionCard>
  );
}

function LocationCard({ profile }: { profile: UserProfileType }) {
  const location = profile.locationDetail;
  const [editing, setEditing] = useState(false);
  const save = useSaveProfile();
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LocationDetailsValidatorType>({
    resolver: zodResolver(locationDetailsValidator),
    values: { city: location?.city ?? "", state: location?.state ?? "", pincode: location?.pinCode ?? "" },
  });

  const cancel = () => {
    reset();
    setEditing(false);
  };

  const onSubmit = async (data: LocationDetailsValidatorType) => {
    const ok = await save(() => updateProfile({ locationDetail: data }), "Location saved");
    if (ok) setEditing(false);
  };

  console.log(profile);

  return (
    <ProfileSectionCard
      title="Location"
      icon={MapPin}
      editLabel="Edit location details"
      onEdit={editing ? undefined : () => setEditing(true)}
    >
      {editing ? (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className={FORM}>
          <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <TextField label="City" required autoComplete="address-level2" error={errors.city?.message} {...register("city")} />
            <TextField label="State" required autoComplete="address-level1" error={errors.state?.message} {...register("state")} />
            <TextField
              label="Pincode"
              required
              mono
              inputMode="numeric"
              maxLength={6}
              autoComplete="postal-code"
              error={errors.pincode?.message}
              {...register("pincode")}
            />
          </div>
          <EditFormActions onCancel={cancel} saving={isSubmitting} />
        </form>
      ) : (
        <dl className="grid grid-cols-2 gap-gutter-md p-gutter-lg sm:grid-cols-3">
          <DetailItem label="City" value={location?.city} />
          <DetailItem label="State" value={location?.state} />
          <DetailItem label="Pincode" value={location?.pinCode} mono />
        </dl>
      )}
    </ProfileSectionCard>
  );
}

function GuardianCard({ profile }: { profile: UserProfileType }) {
  const [editing, setEditing] = useState(false);
  const save = useSaveProfile();
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<GuardianContactValidatorType>({
    resolver: zodResolver(guardianContactValidator),
    values: { guardianContact: profile.guardianContact ?? "" },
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
        <form noValidate onSubmit={handleSubmit(onSubmit)} className={FORM}>
          <TextField
            label="Guardian contact number"
            required
            mono
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            hint="Required for players under 18"
            error={errors.guardianContact?.message}
            {...register("guardianContact")}
          />
          <EditFormActions onCancel={cancel} saving={isSubmitting} />
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-gutter-md p-gutter-lg">
          <dl>
            <DetailItem label="Emergency / guardian phone" value={profile.guardianContact} mono />
          </dl>
          <span className="badge bg-surface-container text-on-surface-variant">Required for players under 18</span>
        </div>
      )}
    </ProfileSectionCard>
  );
}
