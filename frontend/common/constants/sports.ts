/** Display names for the backend's `AvailableSports`. */
export const SPORT_LABELS = {
  CRICKET: "Cricket",
  FOOTBALL: "Football",
  BADMINTON: "Badminton",
  PICKLEBALL: "Pickleball",
} as const;

/** Each sport's own banner, for a tournament or team without one (1280 × 720). */
export const GAME_BANNERS: Record<string, string> = {
  CRICKET: "/images/banners/cricket.jpg",
  FOOTBALL: "/images/banners/football.jpg",
  BADMINTON: "/images/banners/badminton.jpg",
  PICKLEBALL: "/images/banners/pickleball.jpg",
};
