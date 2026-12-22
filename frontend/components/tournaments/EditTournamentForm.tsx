"use client";

import { useState, useTransition } from "react";
import { Check, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import { updateTournamentAction } from "@/app/(root)/organise/actions";
import { Button } from "@/components/ui/button";
import type { TournamentDetailsType } from "@/types/tournaments/TournamentApiTypes";
import { BannerField } from "./BannerField";
import { TournamentFields } from "./TournamentFields";

type EditTournamentFormProps = {
  slug: string;
  details: TournamentDetailsType;
  hasLogo: boolean;
};

/** Edits a tournament's details and, if another one is chosen, its banner. */
export function EditTournamentForm({ slug, details, hasLogo }: EditTournamentFormProps) {
  /** Changing it remounts the banner picker, which clears it. */
  const [bannerKey, setBannerKey] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const result = await updateTournamentAction(slug, data);
        if (!result.ok) {
          setErrors(result.errors ?? {});
          toast.error(result.message);
          return;
        }
      } catch {
        toast.error("Something went wrong. Please try again.");
        return;
      }
      setErrors({});
      setBannerKey((key) => key + 1);
      toast.success("Changes saved.");
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={(event) => {
        const { name } = event.target as unknown as HTMLInputElement;
        setErrors((current) => (current[name] ? { ...current, [name]: "" } : current));
      }}
      noValidate
      aria-busy={pending}
      className="grid grid-cols-1 gap-gutter-md p-gutter-lg md:grid-cols-12"
    >
      <BannerField
        key={bannerKey}
        label="Replace banner (optional)"
        error={errors.bannerImage}
        onError={(message) => setErrors((current) => ({ ...current, bannerImage: message }))}
      />
      <BannerField
        key={`logo-${bannerKey}`}
        name="logoImage"
        label={hasLogo ? "Replace logo (optional)" : "Tournament logo (optional)"}
        hint="Upload logo (PNG, JPG or WebP · square · max 1 MB)"
        error={errors.logoImage}
        onError={(message) => setErrors((current) => ({ ...current, logoImage: message }))}
      />
      <TournamentFields
        values={details}
        organiser={{ name: details.organiserName ?? "", phone: details.organiserPhone ?? "" }}
        errors={errors}
      />
      <div className="flex justify-end border-t border-outline-variant pt-gutter-md md:col-span-12">
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Check aria-hidden />}
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
