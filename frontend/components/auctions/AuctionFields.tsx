"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { SelectField, TextField } from "@/components/onboarding/FormField";
import { Button } from "@/components/ui/button";
import { labelOptions, SPORT_LABELS } from "@/constants/tournaments";
import type { AuctionRequestType } from "@/types/auctions/AuctionApiTypes";
import { MoneyField } from "./MoneyField";

export type TournamentOption = { id: number; name: string };

const NO_TOURNAMENT = "none";
const MAX_STEPS = 10;

const DEFAULTS = {
  purse: 1_000_000,
  minPlayers: 11,
  maxPlayers: 15,
  basePrice: 10_000,
  rtmCards: 0,
  bidSteps: [
    { from: 0, step: 5_000 },
    { from: 100_000, step: 10_000 },
  ],
};

type AuctionFieldsProps = {
  auction?: AuctionRequestType;
  tournaments: TournamentOption[];
  errors: Record<string, string>;
};

/** Name and rules, used to create an auction and to change it later. */
export function AuctionFields({ auction, tournaments, errors }: AuctionFieldsProps) {
  const values = auction ?? DEFAULTS;
  const [steps, setSteps] = useState(() => values.bidSteps.map((step, id) => ({ id, ...step }) as Step));

  return (
    <>
      <TextField
        label="Auction name"
        name="name"
        required
        maxLength={100}
        defaultValue={auction?.name}
        placeholder="Season 10 player auction"
        error={errors.name}
        className="md:col-span-12"
      />
      <SelectField
        label="Sport"
        name="sport"
        required
        placeholder="Choose a sport"
        options={labelOptions(SPORT_LABELS)}
        defaultValue={auction?.sport ?? ""}
        error={errors.sport}
        className="md:col-span-6"
      />
      <SelectField
        label="Tournament"
        name="tournamentId"
        placeholder="Choose a tournament"
        options={[
          { value: NO_TOURNAMENT, label: "Not for a tournament" },
          ...tournaments.map(({ id, name }) => ({ value: String(id), label: name })),
        ]}
        defaultValue={String(auction?.tournamentId ?? NO_TOURNAMENT)}
        error={errors.tournamentId}
        className="md:col-span-6"
      />
      <MoneyField
        label="Purse for each team (₹)"
        name="purse"
        required
        defaultValue={values.purse}
        error={errors.purse}
        className="md:col-span-6"
      />
      <MoneyField
        label="Lowest base price (₹)"
        name="basePrice"
        required
        defaultValue={values.basePrice}
        hint="Teams always keep this much back for each player they still need."
        error={errors.basePrice}
        className="md:col-span-6"
      />
      <TextField
        label="Fewest players in a team"
        name="minPlayers"
        type="number"
        min={1}
        max={100}
        required
        mono
        defaultValue={values.minPlayers}
        error={errors.minPlayers}
        className="md:col-span-6"
      />
      <TextField
        label="Most players in a team"
        name="maxPlayers"
        type="number"
        min={1}
        max={100}
        required
        mono
        defaultValue={values.maxPlayers}
        error={errors.maxPlayers}
        className="md:col-span-6"
      />

      <TextField
        label="Right to Match (RTM) cards for each team"
        name="rtmCards"
        type="number"
        min={0}
        max={20}
        mono
        defaultValue={values.rtmCards}
        hint="With a card, a player's previous team can match the winning bid. 0 turns it off."
        error={errors.rtmCards}
        className="md:col-span-12"
      />

      <fieldset className="flex flex-col gap-gutter-sm md:col-span-12">
        <legend className="type-label text-on-surface">Bid steps *</legend>
        <p className="text-label-sm text-on-surface-variant">How much each new bid goes up by, as the price rises.</p>
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-end gap-gutter-sm">
            {index === 0 ? (
              <TextField label="From (₹)" mono value="0" readOnly className="min-w-0 flex-1" />
            ) : (
              <MoneyField label="From (₹)" name="stepFrom" defaultValue={step.from} className="min-w-0 flex-1" />
            )}
            <MoneyField label="Goes up by (₹)" name="stepAmount" defaultValue={step.step} className="min-w-0 flex-1" />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove bid step ${index + 1}`}
              className={index === 0 ? "invisible" : undefined}
              onClick={() => setSteps((current) => current.filter(({ id }) => id !== step.id))}
            >
              <X aria-hidden />
            </Button>
          </div>
        ))}
        {errors.bidSteps && (
          <span role="alert" className="text-label-sm text-error">
            {errors.bidSteps}
          </span>
        )}
        {steps.length < MAX_STEPS && (
          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={() => setSteps((current) => [...current, { id: Math.max(...current.map(({ id }) => id)) + 1 }])}
          >
            <Plus aria-hidden />
            Add a step
          </Button>
        )}
      </fieldset>
    </>
  );
}

/** A step just added has no amounts yet. */
type Step = { id: number; from?: number; step?: number };
