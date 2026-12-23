"use client";

import { UserMinus } from "lucide-react";
import { withdrawEntryAction } from "@/app/(root)/teams/actions";
import { ConfirmButton } from "@/components/auctions/ConfirmButton";
import { useTeamAction } from "@/hooks/useTeamAction";

/** Lets the organiser take a team out of a category, which frees its place. */
export function RemoveEntry({ entryId, teamName }: { entryId: number; teamName: string }) {
  const { pending, run } = useTeamAction();
  return (
    <ConfirmButton
      label={`Remove ${teamName}`}
      size="icon"
      variant="ghost"
      confirmText="Yes, remove"
      pending={pending}
      onConfirm={() => run(() => withdrawEntryAction(entryId), { success: `${teamName} removed.` })}
    >
      <UserMinus aria-hidden />
    </ConfirmButton>
  );
}
