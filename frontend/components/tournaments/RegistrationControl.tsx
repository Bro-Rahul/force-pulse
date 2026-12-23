"use client";

import { DoorClosed, DoorOpen } from "lucide-react";
import { setRegistrationsAction } from "@/app/(root)/organise/actions";
import { Button } from "@/components/ui/button";
import { useTeamAction } from "@/hooks/useTeamAction";

/** Closes or reopens registrations while the tournament stays published. */
export function RegistrationControl({ slug, open }: { slug: string; open: boolean }) {
  const { pending, run } = useTeamAction();
  const Icon = open ? DoorClosed : DoorOpen;
  return (
    <div className="flex flex-col gap-gutter-xs md:items-end">
      <Button
        type="button"
        variant={open ? "outline" : "secondary"}
        disabled={pending}
        onClick={() =>
          run(() => setRegistrationsAction(slug, !open), {
            success: open ? "Registrations closed." : "Registrations open.",
          })
        }
      >
        <Icon aria-hidden />
        {open ? "Close registrations" : "Open registrations"}
      </Button>
      <p className="text-label-sm text-on-primary/80">
        {open ? "Teams can register now." : "No new teams can register."}
      </p>
    </div>
  );
}
