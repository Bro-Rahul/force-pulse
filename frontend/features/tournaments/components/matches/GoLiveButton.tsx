"use client";

import { useRouter } from "next/navigation";
import { Radio } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { setMatchStatusAction } from "@/features/tournaments/actions";

/** Makes a scheduled match live and opens its scorer screen. The clock waits there for the kick-off. */
export function GoLiveButton({ matchId, scoreHref }: { matchId: number; scoreHref: string }) {
  const router = useRouter();
  const { pending, run } = useServerAction();

  return (
    <Button
      type="button"
      size="sm"
      disabled={pending}
      onClick={() =>
        run(() => setMatchStatusAction(matchId, "LIVE"), {
          success: "The match is live.",
          onSuccess: () => router.push(scoreHref),
        })
      }
    >
      <Radio aria-hidden />
      {pending ? "Going live…" : "Go live"}
    </Button>
  );
}
