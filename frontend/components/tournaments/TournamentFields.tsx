import { ChevronDown } from "lucide-react";
import { TextAreaField, TextField } from "@/components/onboarding/FormField";
import type { TournamentDetailsType } from "@/types/tournaments/TournamentApiTypes";

export type OrganiserContact = { name: string; phone: string };

type TournamentFieldsProps = {
  /** Current values when editing. */
  values?: TournamentDetailsType;
  /** Filled in for the organiser, who can change it. */
  organiser: OrganiserContact;
  /** Earliest date the pickers offer, "yyyy-mm-dd". */
  minDate?: string;
  errors: Record<string, string>;
};

/** The fields shared by the create and edit forms, for a 12-column grid. The Server Action validates them. */
export function TournamentFields({ values, organiser, minDate, errors }: TournamentFieldsProps) {
  return (
    <>
      <TextField
        label="Tournament name"
        name="name"
        required
        maxLength={100}
        placeholder="e.g. Mumbai Monsoon Cup 2027"
        defaultValue={values?.name}
        error={errors.name}
        className="md:col-span-12"
      />
      <TextField
        label="City"
        name="city"
        required
        maxLength={255}
        placeholder="e.g. Mumbai"
        defaultValue={values?.city ?? undefined}
        error={errors.city}
        className="md:col-span-6"
      />
      <TextField
        label="Ground"
        name="venue"
        required
        maxLength={255}
        placeholder="e.g. Shivaji Park"
        defaultValue={values?.venue ?? undefined}
        error={errors.venue}
        className="md:col-span-6"
      />
      <TextField
        label="Start date"
        name="startDate"
        type="date"
        mono
        required
        min={minDate}
        defaultValue={values?.startDate?.slice(0, 10)}
        error={errors.startDate}
        className="md:col-span-6"
      />
      <TextField
        label="End date"
        name="endDate"
        type="date"
        mono
        required
        min={minDate}
        defaultValue={values?.endDate?.slice(0, 10)}
        error={errors.endDate}
        className="md:col-span-6"
      />
      <TextField
        label="Organiser name"
        name="organiserName"
        required
        maxLength={100}
        autoComplete="name"
        defaultValue={organiser.name}
        error={errors.organiserName}
        className="md:col-span-6"
      />
      <TextField
        label="Organiser number"
        name="organiserPhone"
        type="tel"
        mono
        required
        autoComplete="tel"
        placeholder="98765 43210"
        hint="Signed-in users can see this once you publish, so teams can call you."
        defaultValue={organiser.phone}
        error={errors.organiserPhone}
        className="md:col-span-6"
      />
      <details className="group rounded-xl border border-outline-variant md:col-span-12">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-gutter-sm rounded-xl p-gutter-md type-label text-on-surface focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
          Description, rules and terms (optional)
          <ChevronDown className="size-4.5 shrink-0 transition-state group-open:rotate-180" aria-hidden />
        </summary>
        <div className="grid grid-cols-1 gap-gutter-md p-gutter-md pt-0 md:grid-cols-2">
          <TextAreaField
            label="Description"
            name="description"
            rows={3}
            placeholder="Who is it for, and what makes it worth entering?"
            defaultValue={values?.description ?? undefined}
            className="md:col-span-2"
          />
          <TextAreaField
            label="Game rules"
            name="gameRules"
            rows={4}
            placeholder="Match length, tie-breaks, equipment…"
            defaultValue={values?.gameRules ?? undefined}
          />
          <TextAreaField
            label="Terms and conditions"
            name="termsAndConditions"
            rows={4}
            placeholder="Entry fees, refunds, code of conduct…"
            defaultValue={values?.termsAndConditions ?? undefined}
          />
        </div>
      </details>
    </>
  );
}
