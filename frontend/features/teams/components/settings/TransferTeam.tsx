"use client";

import { useState } from "react";
import { transferTeamAction } from "@/features/teams/actions";
import { ConfirmButton } from "@/common/components/ConfirmButton";
import { SelectField } from "@/common/components/form/FormField";
import { useServerAction } from "@/common/hooks/useServerAction";
import type { TeamPlayerType } from "@/features/teams/types/TeamApiTypes";

/** Owner only: makes another member the owner. The old owner stays in the team. */
export function TransferTeam({ teamId, members }: { teamId: number; members: TeamPlayerType[] }) {
  const { pending, run } = useServerAction();
  const [memberId, setMemberId] = useState("");
  const member = members.find((item) => String(item.id) === memberId);

  if (members.length === 0) {
    return (
      <p className="p-gutter-lg type-body text-on-surface-variant">
        Nobody else in the team has an account yet, so there&apos;s no one to hand it to.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-gutter-md p-gutter-lg sm:flex-row sm:items-end sm:justify-between">
      <SelectField
        label="New team admin"
        placeholder="Choose a player"
        options={members.map((item) => ({ value: String(item.id), label: item.username }))}
        value={memberId}
        onChange={(event) => setMemberId(event.target.value)}
        className="sm:w-80"
      />
      {member && (
        <ConfirmButton
          key={member.id}
          confirmText={`Yes, make ${member.username} the team admin`}
          pending={pending}
          onConfirm={() =>
            run(() => transferTeamAction(teamId, member.id), { success: `${member.username} now owns the team.` })
          }
        >
          Hand over team
        </ConfirmButton>
      )}
    </div>
  );
}
