import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { ConfirmActionButton } from "@/common/components/ConfirmActionButton";
import { buttonVariants } from "@/common/components/ui/button";
import { deleteEventAction } from "@/features/tournaments/actions";

type EventRowActionsProps = {
  matchId: number;
  sequenceNumber: number;
  /** For screen readers, e.g. "Goal, 12', A. D'Souza". */
  name: string;
  /** The scorer screen with this event in its form. */
  editHref: string;
};

/** Edit and Delete for one event. */
export function EventRowActions({ matchId, sequenceNumber, name, editHref }: EventRowActionsProps) {
  return (
    <span className="inline-flex flex-wrap items-center justify-end gap-gutter-sm">
      <Link href={editHref} aria-label={`Edit ${name}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
        <Pencil aria-hidden />
        Edit
      </Link>
      <ConfirmActionButton
        size="sm"
        label={`Delete ${name}`}
        confirmText="Yes, delete"
        action={deleteEventAction.bind(null, matchId, sequenceNumber)}
        success="Event deleted."
      >
        <Trash2 aria-hidden />
        Delete
      </ConfirmActionButton>
    </span>
  );
}
