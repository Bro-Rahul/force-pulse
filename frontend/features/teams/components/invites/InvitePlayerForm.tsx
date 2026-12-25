"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { invitePlayerAction } from "@/features/teams/actions";
import { TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { smsHref } from "@/features/teams/services/inviteLinks.service";
import { invitePlayerValidator, type InvitePlayerValidatorType } from "@/features/teams/validators/teamValidators";

function openOnPhone(href: string) {
  // Computers often have no messages app, so there the owner uses the buttons in the list instead.
  if (!window.matchMedia("(pointer: coarse)").matches) return;
  const link = document.createElement("a");
  link.href = href;
  document.body.append(link);
  link.click();
  link.remove();
}

type InvitePlayerFormProps = { teamId: number; teamName: string; joinBase: string };

/** Adds a player by name and number, who doesn't need an account. */
export function InvitePlayerForm({ teamId, teamName, joinBase }: InvitePlayerFormProps) {
  const { pending, run } = useServerAction();
  const form = useForm<InvitePlayerValidatorType>({
    resolver: zodResolver(invitePlayerValidator),
    defaultValues: { name: "", phoneNumber: "" },
  });
  const { control } = form;

  const onSubmit = (values: InvitePlayerValidatorType) =>
    run(() => invitePlayerAction(teamId, values), {
      success: "Player invited.",
      onSuccess: (player) => {
        form.reset();
        openOnPhone(smsHref(teamName, player.name, joinBase + player.inviteToken, player.phone));
      },
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      aria-busy={pending}
      className="grid grid-cols-1 items-start gap-gutter-md md:grid-cols-12"
    >
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Player full name"
            required
            maxLength={100}
            autoComplete="off"
            placeholder="e.g. Kabir Sharma"
            error={error?.message}
            className="md:col-span-5"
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
            type="tel"
            mono
            required
            autoComplete="off"
            placeholder="e.g. +91 98765 43210"
            error={error?.message}
            className="md:col-span-4"
          />
        )}
      />
      <Button type="submit" disabled={pending} className="h-11 md:col-span-3 md:mt-6.5">
        <Send aria-hidden />
        Send invite
      </Button>
      <p className="text-label-sm text-on-surface-variant md:col-span-12">
        On your phone, your messages app then opens with their link. On a computer, send it with the buttons next to
        their name.
      </p>
    </form>
  );
}
