"use client";

import { useRef, useState } from "react";
import { Mail, UserPlus } from "lucide-react";
import { addMemberAction } from "@/features/teams/actions";
import { TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";

/** Owner only: adds someone who already has an account. */
export function AddMemberByEmail({ teamId }: { teamId: number }) {
  const formRef = useRef<HTMLFormElement>(null);
  const { pending, run } = useServerAction();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "");
    run(() => addMemberAction(teamId, email), {
      success: "Player added to the team.",
      onSuccess: () => {
        setErrors({});
        formRef.current?.reset();
      },
      onFailure: (result) => setErrors(result.errors ?? {}),
    });
  }

  return (
    <div className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-md">
      <div className="flex flex-wrap items-center gap-x-gutter-sm">
        <Mail className="size-4.5 text-primary" aria-hidden />
        <h3 className="type-title-md text-on-surface">Add player via email</h3>
        <span className="text-label-sm text-on-surface-variant">· Adds someone who already has an account</span>
      </div>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        aria-busy={pending}
        className="grid grid-cols-1 items-start gap-gutter-md md:grid-cols-12"
      >
        <TextField
          label="Player email address"
          name="email"
          type="email"
          required
          autoComplete="off"
          placeholder="e.g. player@clubmail.in"
          hint="The Google account they use on Force Pulse."
          error={errors.email}
          className="md:col-span-9"
        />
        <Button type="submit" disabled={pending} variant="secondary" className="h-11 md:col-span-3 md:mt-6.5">
          <UserPlus aria-hidden />
          Add by email
        </Button>
      </form>
    </div>
  );
}
