"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { saveTeamAction } from "@/features/auctions/actions";
import { TextField } from "@/common/components/form/FormField";
import { ImageField } from "@/common/components/form/ImageField";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import type { AuctionTeamType } from "@/features/auctions/types/AuctionApiTypes";
import { auctionTeamValidator, type AuctionTeamValidatorType } from "@/features/auctions/validators/auctionValidators";

type AuctionTeamFormProps = {
  auctionId: number;
  /** The team to change; without one, a new team is added. */
  team?: AuctionTeamType;
  autoFocus?: boolean;
  onSaved: () => void;
  onCancel?: () => void;
};

export function AuctionTeamForm({ auctionId, team, autoFocus, onSaved, onCancel }: AuctionTeamFormProps) {
  const { pending, run } = useServerAction();
  const form = useForm<AuctionTeamValidatorType>({
    resolver: zodResolver(auctionTeamValidator),
    defaultValues: { name: team?.name ?? "", shortCode: team?.shortCode ?? "", logo: null },
  });
  const { control } = form;

  const onSubmit = (values: AuctionTeamValidatorType) =>
    run(() => saveTeamAction(auctionId, team?.id ?? null, values), {
      success: team ? "Team saved." : "Team added.",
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
            label="Team name"
            required
            maxLength={60}
            autoFocus={autoFocus}
            placeholder="Mumbai Lions"
            error={error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="shortCode"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Short code"
            required
            minLength={2}
            maxLength={5}
            autoCapitalize="characters"
            placeholder="MUM"
            hint="2 to 5 letters or numbers, shown on the live screens."
            error={error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="logo"
        render={({ field, fieldState: { error } }) => (
          <ImageField
            {...field}
            label={team ? "Replace logo (optional)" : "Logo (optional)"}
            hint="PNG, JPG or WebP, up to 1 MB"
            onChange={(file) => form.setValue("logo", file, { shouldValidate: true })}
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
          {pending ? "Saving…" : team ? "Save team" : "Add team"}
        </Button>
      </div>
    </form>
  );
}
