"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/common/components/ui/button";

/** Shown when the profile API fails (backend down, unexpected error). */
export default function ProfileError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="page-container section-y">
      <div role="alert" className="card-surface items-start">
        <h1 className="type-title-lg text-on-surface">We couldn’t load your profile</h1>
        <p className="type-body text-on-surface-variant">Check your connection and try again.</p>
        <Button variant="outline" onClick={() => retry()}>
          <RotateCcw data-icon="inline-start" aria-hidden />
          Try again
        </Button>
      </div>
    </div>
  );
}
