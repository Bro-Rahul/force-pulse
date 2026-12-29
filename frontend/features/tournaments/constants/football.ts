import type { FootballPeriodType } from "@/features/tournaments/types/MatchApiTypes";

export const PERIOD_LABELS: Record<FootballPeriodType, string> = {
  FIRST_HALF: "1st half",
  SECOND_HALF: "2nd half",
  EXTRA_TIME_FIRST_HALF: "Extra time 1st half",
  EXTRA_TIME_SECOND_HALF: "Extra time 2nd half",
  PENALTY_SHOOTOUT: "Penalty shootout",
};

/** What a scorer can record. The backend counts a player's second yellow card as a red one. */
export const EVENT_TYPES = {
  GOAL: { label: "Goal", category: "goals", hint: "Choose who scored and, if you like, who assisted." },
  OWN_GOAL: { label: "Own goal", category: "goals", hint: "Choose who touched it in. The other team gets the goal." },
  YELLOW_CARD: { label: "Yellow card", category: "cards", hint: "A second yellow card sends the player off." },
  RED_CARD: { label: "Red card", category: "cards", hint: "Only for a straight red card." },
  SUBSTITUTION: { label: "Substitution", category: "subs", hint: "Choose who comes off and who comes on." },
  KICK_SCORED: { label: "Penalty scored", category: "shootout", hint: "Choose who took the kick." },
  KICK_MISSED: { label: "Missed or saved", category: "shootout", hint: "Choose who took the kick." },
} as const;

export type EventTypeKey = keyof typeof EVENT_TYPES;

/** The tabs of the event form. The shootout has only its own. */
export const EVENT_CATEGORIES = [
  { category: "goals", label: "Goals", first: "GOAL" },
  { category: "cards", label: "Cards", first: "YELLOW_CARD" },
  { category: "subs", label: "Substitution", first: "SUBSTITUTION" },
] as const satisfies readonly { category: string; label: string; first: EventTypeKey }[];

export const SCORING_METHODS = { NORMAL: "Normal play", PENALTY: "Penalty kick", FREE_KICK: "Free kick" } as const;

export const GOAL_TECHNIQUES = {
  RIGHT_FOOT: "Right foot",
  LEFT_FOOT: "Left foot",
  HEADER: "Header",
  OTHER: "Other",
} as const;

export const YELLOW_REASONS = {
  UNSPORTING_BEHAVIOUR: "Unsporting behaviour",
  DISSENT: "Dissent",
  TIME_WASTING: "Time wasting",
  PERSISTENT_FOULING: "Repeated fouls",
  OTHER: "Other",
} as const;

export const RED_REASONS = {
  SERIOUS_FOUL_PLAY: "Serious foul play",
  VIOLENT_CONDUCT: "Violent conduct",
  DENYING_GOAL_OPPORTUNITY: "Denied a clear goal",
  OFFENSIVE_LANGUAGE: "Offensive language",
  OTHER: "Other",
} as const;
