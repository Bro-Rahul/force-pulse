"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ListPlus, Plus, X } from "lucide-react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { savePlayerFieldsAction } from "@/features/auctions/actions";
import { FieldError } from "@/common/components/form/FormField";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { Button } from "@/common/components/ui/button";
import { MAX_PLAYER_FIELDS } from "@/features/auctions/constants/auctions";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import { playerFieldsValidator, type PlayerFieldsValidatorType } from "@/features/auctions/validators/auctionValidators";

const SCREENS = [
  { name: "onHost", label: "Host screen" },
  { name: "onLive", label: "Live layout" },
] as const;

/** Which details are kept about players, and which screens show them. Give it a new key to load saved fields. */
export function PlayerFields({ auction }: { auction: AuctionType }) {
  const { pending, run } = useServerAction();
  const [open, setOpen] = useState(false);
  const form = useForm<PlayerFieldsValidatorType>({
    resolver: zodResolver(playerFieldsValidator),
    defaultValues: { fields: auction.playerFields },
  });
  const { control } = form;
  const { fields: rows, append, remove } = useFieldArray({ control, name: "fields" });
  const current = useWatch({ control, name: "fields" });

  const removed = auction.playerFields.filter(
    ({ key }) =>
      key && !current.some((field) => field.key === key) && auction.players.some((player) => player.details[key]),
  );

  const onSubmit = (values: PlayerFieldsValidatorType) =>
    run(() => savePlayerFieldsAction(auction.id, values), {
      success: "Fields saved.",
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <SectionCard
      title="Player fields"
      icon={ListPlus}
      description="Age, matches, strike rate and anything else you need."
      badge={<CountBadge>{auction.playerFields.length}</CountBadge>}
      action={
        <Button type="button" variant="outline" aria-expanded={open} onClick={() => setOpen((shown) => !shown)}>
          {open ? "Close" : "Edit fields"}
        </Button>
      }
    >
      {open && (
        <form
          noValidate
          aria-busy={pending}
          className="flex flex-col gap-gutter-md p-gutter-lg"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <ul className="flex flex-col gap-gutter-md">
            {rows.map((row, index) => (
              <li key={row.id} className="flex flex-col gap-gutter-xs">
                <div className="flex gap-gutter-xs">
                  <Controller
                    control={control}
                    name={`fields.${index}.label`}
                    render={({ field, fieldState: { error } }) => (
                      <div className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
                        <input
                          {...field}
                          aria-label={`Name of field ${index + 1}`}
                          aria-invalid={error ? true : undefined}
                          aria-describedby={error ? `${row.id}-error` : undefined}
                          maxLength={30}
                          placeholder="Village"
                          // A row that was just added.
                          autoFocus={row.key === null}
                          className="h-10 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-body-md text-on-surface focus:border-primary focus:outline-2 focus:outline-primary/20 aria-invalid:border-error"
                        />
                        <FieldError id={row.id} error={error?.message} />
                      </div>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${current[index]?.label || "field"}`}
                    onClick={() => remove(index)}
                  >
                    <X aria-hidden />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-gutter-md text-body-md text-on-surface-variant">
                  {SCREENS.map((screen) => (
                    <Controller
                      key={screen.name}
                      control={control}
                      name={`fields.${index}.${screen.name}`}
                      render={({ field: { value, ...field } }) => (
                        <label className="inline-flex items-center gap-gutter-xs">
                          <input {...field} type="checkbox" className="size-4 accent-primary" checked={value} />
                          {screen.label}
                        </label>
                      )}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
          {removed.length > 0 && (
            <p role="status" className="rounded-lg bg-error-container p-gutter-md text-body-md text-on-error-container">
              Saving also deletes what you&apos;ve filled in for {removed.map(({ label }) => label).join(", ")}.
            </p>
          )}
          <div className="flex flex-wrap justify-between gap-gutter-sm">
            <Button
              type="button"
              variant="outline"
              disabled={rows.length >= MAX_PLAYER_FIELDS}
              onClick={() => append({ key: null, label: "", onHost: true, onLive: false }, { shouldFocus: false })}
            >
              <Plus aria-hidden />
              Add a field
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save fields"}
            </Button>
          </div>
        </form>
      )}
    </SectionCard>
  );
}
