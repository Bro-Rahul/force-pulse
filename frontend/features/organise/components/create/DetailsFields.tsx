"use client";

import { TournamentFields, TournamentImageField } from "@/features/organise/components/TournamentFields";
import { useToday } from "@/features/organise/hooks/useToday";
import { BannerField } from "./BannerField";
import { SlugField } from "./SlugField";

/** A new tournament's details: the shared fields with a slug, a banner preview and no past dates. */
export function DetailsFields() {
  return (
    <TournamentFields
      minDate={useToday()}
      besideName={<SlugField />}
      images={
        <>
          <BannerField />
          <TournamentImageField
            name="logoImage"
            label="Tournament logo (optional)"
            hint="Upload logo (PNG, JPG or WebP · square · max 1 MB)"
          />
        </>
      }
    />
  );
}
