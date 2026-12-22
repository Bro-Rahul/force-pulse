"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { deleteCategoryAction } from "@/app/(root)/organise/actions";
import { Button } from "@/components/ui/button";
import { AGE_LABELS, FORMAT_LABELS, GENDER_LABELS, SPORT_LABELS } from "@/constants/tournaments";
import type { TournamentCategoryType } from "@/types/tournaments/TournamentApiTypes";

/** "20 overs · T20", "11v11 · 90 minutes", or nothing for sports without extra fields. */
function sportDetails({ additionalDetails }: TournamentCategoryType): string {
  const sport = additionalDetails?.sport;
  if (!sport) return "";
  if ("overs" in sport) return `${sport.cricketFormate} · ${sport.overs} overs`;
  return `${sport.teamVariation} · ${sport.matchDuration} minutes`;
}

type CategoryListProps = { slug: string; categories: TournamentCategoryType[] };

/** The tournament's categories. Removing one asks for a second click, since its team entries go with it. */
export function CategoryList({ slug, categories }: CategoryListProps) {
  const [confirming, setConfirming] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  function remove(categorySlug: string) {
    startTransition(async () => {
      try {
        const result = await deleteCategoryAction(slug, categorySlug);
        if (!result.ok) toast.error(result.message);
        else toast.success("Category removed.");
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
      setConfirming(null);
    });
  }

  if (categories.length === 0) {
    return (
      <p className="p-gutter-xl text-center type-body text-on-surface-variant">
        No categories yet. Add one below, then publish your tournament.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-outline-variant">
      {categories.map((category) => {
        const details = sportDetails(category);
        const title = [SPORT_LABELS[category.selectedSports], category.divisionName].filter(Boolean).join(" · ");
        return (
          <li
            key={category.id}
            className="flex flex-col justify-between gap-gutter-md p-gutter-lg sm:flex-row sm:items-center"
          >
            <div className="flex min-w-0 flex-col gap-gutter-xs">
              <h3 className="type-title-md wrap-break-word text-on-surface">{title}</h3>
              <p className="type-body text-on-surface-variant">
                {[
                  GENDER_LABELS[category.genderFormat],
                  AGE_LABELS[category.ageFormat],
                  FORMAT_LABELS[category.format],
                  details,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p className="text-label-sm tabular-nums text-on-surface-variant">
                {category.totalTeams} teams · {category.playersPerTeam} players each · {category.substitutesAllow}{" "}
                substitutes
              </p>
            </div>
            {confirming === category.id ? (
              <div className="flex shrink-0 flex-wrap items-center gap-gutter-sm">
                <span className="text-label-sm text-on-surface-variant">Removes its team entries too.</span>
                <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(null)}>
                  Keep
                </Button>
                <Button type="button" variant="destructive" disabled={pending} onClick={() => remove(category.slug)}>
                  Remove
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="ghost"
                className="shrink-0 self-start sm:self-auto"
                aria-label={`Remove ${title}`}
                disabled={pending}
                onClick={() => setConfirming(category.id)}
              >
                <Trash2 aria-hidden />
                Remove
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
