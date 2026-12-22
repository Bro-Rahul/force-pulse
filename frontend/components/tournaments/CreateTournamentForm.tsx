"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Trophy } from "lucide-react";
import toast from "react-hot-toast";
import { createTournamentAction } from "@/app/(root)/organise/actions";
import { SelectField } from "@/components/onboarding/FormField";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { GAME_BANNERS, labelOptions, MULTIPLE_GAMES, SPORT_LABELS, TOURNAMENT_FACILITIES } from "@/constants/tournaments";
import { BannerField } from "./BannerField";
import { type OrganiserContact, TournamentFields } from "./TournamentFields";

type CreateTournamentFormProps = {
  /** Earliest start date allowed, "yyyy-mm-dd". */
  today: string;
  /** The signed-in user, who is the contact unless they change it. */
  organiser: OrganiserContact;
};

/** Without an upload, sends the game's banner as if it had been uploaded, so each tournament owns its image. */
async function addGameBanner(data: FormData) {
  const uploaded = data.get("bannerImage");
  const src = GAME_BANNERS[String(data.get("game"))];
  if (!src || (uploaded instanceof File && uploaded.size > 0)) return;
  const response = await fetch(src);
  if (!response.ok) throw new Error(`Couldn't load ${src}`);
  data.set("bannerImage", new File([await response.blob()], "banner.jpg", { type: "image/jpeg" }));
}

/** "Create a new tournament" form, sent through a Server Action then opens the new tournament to add categories. */
export function CreateTournamentForm({ today, organiser }: CreateTournamentFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  /** Changing it remounts the banner picker, which clears it. */
  const [bannerKey, setBannerKey] = useState(0);
  const [game, setGame] = useState("");
  const [facilities, setFacilities] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  function clearError(field: string) {
    setErrors((current) => {
      if (!(field in current)) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function toggleFacility(name: string) {
    setFacilities((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    facilities.forEach((name) => data.append("facilities", name));
    const name = String(data.get("name") ?? "").trim();

    startTransition(async () => {
      let tournamentId: number;
      try {
        await addGameBanner(data);
        const result = await createTournamentAction(data);
        if (!result.ok) {
          setErrors(result.errors ?? {});
          toast.error(result.message);
          return;
        }
        tournamentId = result.tournamentId;
      } catch {
        toast.error("Something went wrong. Please try again.");
        return;
      }
      setErrors({});
      setBannerKey((key) => key + 1);
      setGame("");
      setFacilities([]);
      formRef.current?.reset();
      toast.success(`${name} saved. Add a category, then publish it.`, { duration: 6000 });
      router.push(`${ROUTES.organiseDetail(tournamentId)}?game=${game}`);
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onChange={(event) => clearError((event.target as unknown as HTMLInputElement).name)}
      noValidate
      aria-busy={pending}
      className="grid grid-cols-1 gap-gutter-md p-gutter-lg md:grid-cols-12"
    >
      <SelectField
        label="Game"
        name="game"
        required
        placeholder="Choose a game"
        options={[...labelOptions(SPORT_LABELS), { value: MULTIPLE_GAMES, label: "More than one game" }]}
        value={game}
        onChange={(event) => setGame(event.target.value)}
        error={errors.game}
        className="md:col-span-12"
      />
      <BannerField
        key={bannerKey}
        label="Tournament banner (optional)"
        hint="Upload your own (16:9 · max 1 MB), or we'll use one that matches the game"
        error={errors.bannerImage}
        onError={(message) => setErrors((current) => ({ ...current, bannerImage: message }))}
      />
      <BannerField
        key={`logo-${bannerKey}`}
        name="logoImage"
        label="Tournament logo (optional)"
        hint="Upload logo (PNG, JPG or WebP · square · max 1 MB)"
        error={errors.logoImage}
        onError={(message) => setErrors((current) => ({ ...current, logoImage: message }))}
      />
      <TournamentFields minDate={today} organiser={organiser} errors={errors} />

      <fieldset className="flex flex-col gap-gutter-sm md:col-span-12">
        <legend className="mb-gutter-sm type-label text-on-surface">Request help from Force (optional)</legend>
        <div className="flex flex-wrap gap-gutter-sm">
          {TOURNAMENT_FACILITIES.map((name) => (
            <button
              key={name}
              type="button"
              className="chip"
              aria-pressed={facilities.includes(name)}
              onClick={() => toggleFacility(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex justify-end border-t border-outline-variant pt-gutter-md md:col-span-12">
        <Button type="submit" variant="secondary" size="lg" className="w-full sm:w-auto" disabled={pending}>
          {pending ? (
            <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden />
          ) : (
            <Trophy aria-hidden />
          )}
          {pending ? "Creating…" : "Create tournament"}
        </Button>
      </div>
    </form>
  );
}
