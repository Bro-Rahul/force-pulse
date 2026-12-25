import { GAME_BANNERS } from "@/common/constants/sports";
import type { SportType } from "@/features/tournaments/types/TournamentApiTypes";

/** The sport's own banner as if it had been uploaded, so each tournament owns its image. Browser only. */
export async function gameBanner(sport: SportType): Promise<File | null> {
  const src = GAME_BANNERS[sport];
  if (!src) return null;
  const response = await fetch(src);
  if (!response.ok) throw new Error(`Couldn't load ${src}`);
  return new File([await response.blob()], "banner.jpg", { type: "image/jpeg" });
}
