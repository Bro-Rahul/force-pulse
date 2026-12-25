"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, UserCheck } from "lucide-react";
import { TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { joinTeamAction, joinTeamByCodeAction } from "@/features/teams/actions";
import { inviteCodeIn } from "@/features/teams/services/inviteLinks.service";
import type { JoinMethodType } from "@/features/teams/services/teamUrls.service";

const METHODS = {
  "team-code": {
    label: "Team code",
    placeholder: "Paste team code (e.g. K7WMP3XR)",
    missing: "Enter the team code",
    button: "Join team",
    icon: LogIn,
    join: (text: string) => joinTeamByCodeAction(text.trim()),
  },
  "invite-code": {
    label: "Player invite code",
    placeholder: "Paste player invite code or link",
    missing: "Enter your invite code",
    button: "Accept & join",
    icon: UserCheck,
    join: (text: string) => joinTeamAction(inviteCodeIn(text)),
  },
} as const;

/** Joins with a code and stays on the page, where the team then shows under "My teams". */
export function JoinCodeForm({ method }: { method: JoinMethodType }) {
  const { label, placeholder, missing, button, icon: Icon, join } = METHODS[method];
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const { pending, run } = useServerAction();
  const [error, setError] = useState<string>();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code") ?? "");
    if (!code.trim()) return setError(missing);
    run(() => join(code), {
      success: "You've joined the team.",
      onSuccess: () => {
        setError(undefined);
        formRef.current?.reset();
        router.refresh();
      },
      onFailure: ({ message }) => setError(message),
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      className="grid grid-cols-1 items-start gap-gutter-md md:grid-cols-12"
    >
      <TextField
        label={label}
        name="code"
        mono
        required
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        error={error}
        className="md:col-span-9"
      />
      <Button type="submit" disabled={pending} className="h-11 md:col-span-3 md:mt-6.5">
        <Icon aria-hidden />
        {pending ? "Joining…" : button}
      </Button>
    </form>
  );
}
