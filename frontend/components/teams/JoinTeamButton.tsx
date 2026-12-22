"use client";

import { useRouter } from "next/navigation";
import { joinTeamAction } from "@/app/(root)/teams/actions";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useTeamAction } from "@/hooks/useTeamAction";

export function JoinTeamButton({ token, teamName }: { token: string; teamName: string }) {
  const router = useRouter();
  const { pending, run } = useTeamAction();

  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      disabled={pending}
      onClick={() =>
        run(() => joinTeamAction(token), {
          success: `You're in ${teamName}.`,
          onSuccess: ({ slug }) => router.replace(ROUTES.teams.detail(slug)),
        })
      }
    >
      {pending ? "Joining…" : "Join team"}
    </Button>
  );
}
