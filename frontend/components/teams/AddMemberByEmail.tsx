"use client";

import { useRef, useState } from "react";
import { UserPlus } from "lucide-react";
import { addMemberAction } from "@/app/(root)/teams/actions";
import { TextField } from "@/components/onboarding/FormField";
import { Button } from "@/components/ui/button";
import { useTeamAction } from "@/hooks/useTeamAction";

/** Owner only: adds someone who already has an account. */
export function AddMemberByEmail({ teamId }: { teamId: number }) {
  const formRef = useRef<HTMLFormElement>(null);
  const { pending, run } = useTeamAction();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => addMemberAction(teamId, data), {
      success: "Player added to the team.",
      onSuccess: () => {
        setErrors({});
        formRef.current?.reset();
      },
      onFailure: (result) => setErrors(result.errors ?? {}),
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate aria-busy={pending} className="flex flex-col gap-gutter-md p-gutter-lg">
      <TextField
        label="Email"
        name="email"
        type="email"
        required
        autoComplete="off"
        placeholder="name@example.com"
        hint="The Google account they use on Force Pulse."
        error={errors.email}
      />
      <Button type="submit" disabled={pending} className="h-11 w-full">
        <UserPlus aria-hidden />
        Add by email
      </Button>
    </form>
  );
}
