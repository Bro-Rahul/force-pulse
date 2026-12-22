import { CircleDot, Feather, Goal, Swords, Trophy, Volleyball, type LucideIcon } from "lucide-react";

const SPORT_ICONS: Record<string, LucideIcon> = {
  cricket: Trophy,
  football: Goal,
  badminton: Feather,
  pickleball: CircleDot,
  kabaddi: Swords,
  volleyball: Volleyball,
};

/** Nearest lucide icon for a sport name (Stitch uses Material `sports_*` symbols). Works on the server and client. */
export const sportIcon = (name: string): LucideIcon => SPORT_ICONS[name.toLowerCase()] ?? Trophy;
