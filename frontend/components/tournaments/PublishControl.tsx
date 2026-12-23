"use client";

import { useTransition } from "react";
import { EyeOff, LoaderCircle, Send } from "lucide-react";
import toast from "react-hot-toast";
import { setTournamentStatusAction } from "@/app/(root)/organise/actions";
import { Button } from "@/components/ui/button";
import type { TournamentStatusType } from "@/types/tournaments/TournamentApiTypes";

type PublishControlProps = {
  slug: string;
  status: TournamentStatusType;
  /** The backend refuses to publish a tournament that teams couldn't enter. */
  hasCategories: boolean;
};

/** Publish / unpublish button. */
export function PublishControl({ slug, status, hasCategories }: PublishControlProps) {
  const [pending, startTransition] = useTransition();
  if (status === "DELETED") return null;

  const isLive = status === "LIVE";
  const blocked = !isLive && !hasCategories;
  const Icon = pending ? LoaderCircle : isLive ? EyeOff : Send;

  function handleClick() {
    startTransition(async () => {
      try {
        const result = await setTournamentStatusAction(slug, isLive ? "DRAFT" : "LIVE");
        if (!result.ok) toast.error(result.message);
        else toast.success(isLive ? "Moved back to draft." : "Published. Everyone can see it, and teams can register.");
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <div className="flex shrink-0 flex-col gap-gutter-xs md:items-end">
      <Button
        type="button"
        variant={isLive ? "outline" : "secondary"}
        size="lg"
        disabled={pending || blocked}
        aria-describedby={blocked ? "publish-hint" : undefined}
        onClick={handleClick}
      >
        <Icon className={pending ? "animate-spin motion-reduce:animate-none" : undefined} aria-hidden />
        {isLive ? "Unpublish" : "Publish tournament"}
      </Button>
      {blocked && (
        <p id="publish-hint" className="text-label-sm text-on-primary/80">
          Add a category first
        </p>
      )}
    </div>
  );
}
