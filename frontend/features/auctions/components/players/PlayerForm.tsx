"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { savePlayerAction } from "@/features/auctions/actions";
import { MoneyField } from "@/features/auctions/components/MoneyField";
import { SelectField, TextField } from "@/common/components/form/FormField";
import { ImageField } from "@/common/components/form/ImageField";
import { Button } from "@/common/components/ui/button";
import { NONE } from "@/common/constants/forms";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { playerFormValues } from "@/features/auctions/services/auctionForms.service";
import { rupees } from "@/common/services/money.service";
import type { AuctionPlayerType, AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import { auctionPlayerValidator, type AuctionPlayerValidatorType } from "@/features/auctions/validators/auctionValidators";

type PlayerFormProps = {
  auction: AuctionType;
  /** The player to change; without one, a new player is added. */
  player?: AuctionPlayerType;
  autoFocus?: boolean;
  onSaved: () => void;
  onCancel?: () => void;
};

export function PlayerForm({ auction, player, autoFocus, onSaved, onCancel }: PlayerFormProps) {
  const { pending, run } = useServerAction();
  const form = useForm<AuctionPlayerValidatorType>({
    resolver: zodResolver(auctionPlayerValidator),
    defaultValues: playerFormValues(auction, player),
  });
  const { control } = form;

  const onSubmit = (values: AuctionPlayerValidatorType) =>
    run(() => savePlayerAction(auction.id, player?.id ?? null, values), {
      success: player ? "Player saved." : "Player added.",
      onSuccess: onSaved,
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      aria-busy={pending}
      className="flex flex-col gap-gutter-md p-gutter-lg"
    >
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Player name"
            required
            maxLength={100}
            autoFocus={autoFocus}
            error={error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="categoryId"
        render={({ field, fieldState: { error } }) => (
          <SelectField
            {...field}
            label="Category"
            placeholder="Choose a category"
            options={[
              { value: NONE, label: "No category" },
              ...auction.categories.map(({ id, name }) => ({ value: String(id), label: name })),
            ]}
            error={error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="role"
        render={({ field, fieldState: { error } }) => (
          <TextField {...field} label="Role" maxLength={50} placeholder="All-rounder" error={error?.message} />
        )}
      />
      <Controller
        control={control}
        name="basePrice"
        render={({ field, fieldState: { error } }) => (
          <MoneyField
            {...field}
            label="Base price (₹)"
            hint={`Leave empty to use the category's price, or ${rupees(auction.basePrice)}.`}
            error={error?.message}
          />
        )}
      />
      {auction.rtmCards > 0 && (
        <Controller
          control={control}
          name="previousTeamId"
          render={({ field, fieldState: { error } }) => (
            <SelectField
              {...field}
              label="Previous team (can use RTM)"
              placeholder="Choose a team"
              options={[
                { value: NONE, label: "None" },
                ...auction.teams.map(({ id, name }) => ({ value: String(id), label: name })),
              ]}
              error={error?.message}
            />
          )}
        />
      )}
      {auction.playerFields.length > 0 && (
        <fieldset className="grid grid-cols-2 gap-gutter-md">
          <legend className="mb-gutter-xs type-label text-on-surface">Player details (optional)</legend>
          {auction.playerFields.map(({ key, label }) => (
            <Controller
              key={key}
              control={control}
              name={`details.${key}`}
              // A field added after this form opened has no value yet.
              defaultValue=""
              render={({ field, fieldState: { error } }) => (
                <TextField {...field} label={label} maxLength={40} error={error?.message} />
              )}
            />
          ))}
        </fieldset>
      )}
      <Controller
        control={control}
        name="photo"
        render={({ field, fieldState: { error } }) => (
          <ImageField
            {...field}
            label={player ? "Replace photo (optional)" : "Photo (optional)"}
            hint="PNG, JPG or WebP, up to 1 MB"
            onChange={(file) => form.setValue("photo", file, { shouldValidate: true })}
            error={error?.message}
          />
        )}
      />
      <div className="flex flex-wrap justify-end gap-gutter-sm">
        {onCancel && (
          <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : player ? "Save player" : "Add player"}
        </Button>
      </div>
    </form>
  );
}
