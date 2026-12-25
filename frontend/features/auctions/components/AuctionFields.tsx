"use client";

import { Plus, X } from "lucide-react";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { FieldError, SelectField, TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { MAX_BID_STEPS } from "@/features/auctions/constants/auctions";
import { labelOptions, NONE } from "@/common/constants/forms";
import { SPORT_LABELS } from "@/common/constants/sports";
import type { TournamentOptionType } from "@/features/tournaments/types/TournamentApiTypes";
import type { AuctionValidatorType } from "@/features/auctions/validators/auctionValidators";
import { MoneyField } from "./MoneyField";

/** Name and rules, used to create an auction and to change it later. Goes inside a `FormProvider`. */
export function AuctionFields({ tournaments }: { tournaments: TournamentOptionType[] }) {
  const { control } = useFormContext<AuctionValidatorType>();

  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Auction name"
            required
            maxLength={100}
            placeholder="Season 10 player auction"
            error={error?.message}
            className="md:col-span-12"
          />
        )}
      />
      <Controller
        control={control}
        name="sport"
        render={({ field, fieldState: { error } }) => (
          <SelectField
            {...field}
            value={field.value ?? ""}
            label="Sport"
            required
            placeholder="Choose a sport"
            options={labelOptions(SPORT_LABELS)}
            error={error?.message}
            className="md:col-span-6"
          />
        )}
      />
      <Controller
        control={control}
        name="tournamentId"
        render={({ field, fieldState: { error } }) => (
          <SelectField
            {...field}
            label="Tournament"
            placeholder="Choose a tournament"
            options={[
              { value: NONE, label: "Not for a tournament" },
              ...tournaments.map(({ id, name }) => ({ value: String(id), label: name })),
            ]}
            error={error?.message}
            className="md:col-span-6"
          />
        )}
      />
      <Controller
        control={control}
        name="purse"
        render={({ field, fieldState: { error } }) => (
          <MoneyField
            {...field}
            label="Purse for each team (₹)"
            required
            error={error?.message}
            className="md:col-span-6"
          />
        )}
      />
      <Controller
        control={control}
        name="basePrice"
        render={({ field, fieldState: { error } }) => (
          <MoneyField
            {...field}
            label="Lowest base price (₹)"
            required
            hint="Teams always keep this much back for each player they still need."
            error={error?.message}
            className="md:col-span-6"
          />
        )}
      />
      <Controller
        control={control}
        name="minPlayers"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Fewest players in a team"
            type="number"
            min={1}
            max={100}
            required
            mono
            error={error?.message}
            className="md:col-span-6"
          />
        )}
      />
      <Controller
        control={control}
        name="maxPlayers"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Most players in a team"
            type="number"
            min={1}
            max={100}
            required
            mono
            error={error?.message}
            className="md:col-span-6"
          />
        )}
      />
      <Controller
        control={control}
        name="rtmCards"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Right to Match (RTM) cards for each team"
            type="number"
            min={0}
            max={20}
            mono
            hint="With a card, a player's previous team can match the winning bid. 0 turns it off."
            error={error?.message}
            className="md:col-span-12"
          />
        )}
      />
      <BidSteps />
    </>
  );
}

function BidSteps() {
  const {
    control,
    formState: { errors },
  } = useFormContext<AuctionValidatorType>();
  const { fields: steps, append, remove } = useFieldArray({ control, name: "bidSteps" });

  return (
    <fieldset className="flex flex-col gap-gutter-sm md:col-span-12">
      <legend className="type-label text-on-surface">Bid steps *</legend>
      <p className="text-label-sm text-on-surface-variant">How much each new bid goes up by, as the price rises.</p>
      {steps.map((step, index) => (
        <div key={step.id} className="flex items-start gap-gutter-sm">
          {index === 0 ? (
            <TextField label="From (₹)" mono value="0" readOnly className="min-w-0 flex-1" />
          ) : (
            <Controller
              control={control}
              name={`bidSteps.${index}.from`}
              render={({ field, fieldState: { error } }) => (
                <MoneyField {...field} label="From (₹)" error={error?.message} className="min-w-0 flex-1" />
              )}
            />
          )}
          <Controller
            control={control}
            name={`bidSteps.${index}.step`}
            render={({ field, fieldState: { error } }) => (
              <MoneyField {...field} label="Goes up by (₹)" error={error?.message} className="min-w-0 flex-1" />
            )}
          />
          {/* Lines the button up with the inputs, below their labels. */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove bid step ${index + 1}`}
            className={index === 0 ? "invisible mt-6.5" : "mt-6.5"}
            onClick={() => remove(index)}
          >
            <X aria-hidden />
          </Button>
        </div>
      ))}
      <FieldError error={errors.bidSteps?.root?.message ?? errors.bidSteps?.message} />
      {steps.length < MAX_BID_STEPS && (
        <Button type="button" variant="outline" className="self-start" onClick={() => append({ from: "", step: "" })}>
          <Plus aria-hidden />
          Add a step
        </Button>
      )}
    </fieldset>
  );
}
