import { SelectField, TextField } from "@/components/onboarding/FormField";
import { BannerField } from "@/components/tournaments/BannerField";
import { labelOptions, SPORT_LABELS } from "@/constants/tournaments";
import type { SportType } from "@/types/tournaments/TournamentApiTypes";

type TeamFieldsProps = {
  errors: Record<string, string>;
  onLogoError: (message: string) => void;
  /** Current values, when editing. */
  team?: { name: string; sport: SportType | null; address: string; bio: string };
};

/**
 * Logo, name and sport, for a 12-column grid. Editing adds the ground and bio.
 * A team's sport can't change once it's set.
 */
export function TeamFields({ errors, onLogoError, team }: TeamFieldsProps) {
  return (
    <>
      <BannerField
        name="teamBanner"
        label={team ? "New team logo" : "Team logo"}
        hint="Upload logo (PNG, JPG or WebP · square · max 1 MB)"
        error={errors.teamBanner}
        onError={onLogoError}
      />
      <TextField
        label="Team name"
        name="name"
        required
        maxLength={60}
        placeholder="e.g. Bandra Coastal XI"
        defaultValue={team?.name}
        error={errors.name}
        className="md:col-span-6"
      />
      {team?.sport ? (
        <div className="flex flex-col gap-1.5 md:col-span-6">
          <span className="type-label text-on-surface">Sport</span>
          <p className="py-2.5 type-body text-on-surface-variant">{SPORT_LABELS[team.sport]} (can&apos;t be changed)</p>
          <input type="hidden" name="sport" value={team.sport} />
        </div>
      ) : (
        <SelectField
          label="Sport"
          name="sport"
          required
          placeholder="Choose a sport"
          options={labelOptions(SPORT_LABELS)}
          error={errors.sport}
          className="md:col-span-6"
        />
      )}
      {team && (
        <>
          <TextField
            label="City / home ground"
            name="address"
            maxLength={200}
            placeholder="e.g. Mumbai · Shivaji Park"
            defaultValue={team.address}
            error={errors.address}
            className="md:col-span-6"
          />
          <TextField
            label="About the team"
            name="teamBio"
            maxLength={250}
            placeholder="e.g. Weekend club side"
            defaultValue={team.bio}
            error={errors.teamBio}
            className="md:col-span-6"
          />
        </>
      )}
    </>
  );
}
