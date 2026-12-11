import type { FeaturedTournament, SportSlug } from "@/types/tournament";
import { ICONS } from "./icons";
import { SPORT_ICONS, SPORT_LABELS } from "./sports";

// Static marketing copy for the home page, taken from the Stitch "Force Pulse — Home" screen.
// FEATURED_TOURNAMENTS is placeholder data until a tournament service exists in services/.

export const HERO_STATS = [
  { value: "12+ Sports", label: "Custom formats & rules" },
  { value: "0.1s Sync", label: "Live bids & match scores" },
  { value: "Big-Screen", label: "Projector & stream ready" },
] as const;

export const SUPPORTED_SPORTS = [
  {
    name: SPORT_LABELS.cricket,
    icon: SPORT_ICONS.cricket,
    description: "T10, T20, box cricket, and franchise leagues with live player auctions and NRR tables.",
  },
  {
    name: SPORT_LABELS.football,
    icon: SPORT_ICONS.football,
    description: "5v5 turf cups, 7v7 leagues, and 11-a-side knockouts with goal difference tracking.",
  },
  {
    name: SPORT_LABELS.badminton,
    icon: SPORT_ICONS.badminton,
    description: "Singles, doubles, and mixed-team club championships with court scheduling.",
  },
  {
    name: SPORT_LABELS.kabaddi,
    icon: SPORT_ICONS.kabaddi,
    description: "Pro-style mat tournaments with category-based player auctions and raid-point logs.",
  },
  {
    name: SPORT_LABELS.volleyball,
    icon: SPORT_ICONS.volleyball,
    description: "Best-of-three and five-set group stages with automated semi-final seeding.",
  },
  {
    name: "Pickleball & More",
    icon: ICONS.addCircle,
    description: "Configure custom match formats, point rules, and squad sizes for any community sport.",
    featured: true,
  },
] as const;

export const AUCTION_FEATURE_TAGS = ["One-click undo", "Excel / CSV import", "Stream overlay"] as const;

export const SERVICES = [
  {
    icon: ICONS.brackets,
    title: "Brackets & fixtures",
    subtitle: "Knockout & league tables",
    description:
      "Generate balanced group stages, round-robin schedules, and knockout trees with automatic venue and time-slot assignments.",
  },
  {
    icon: ICONS.registration,
    title: "Player registration",
    subtitle: "Shareable signup links",
    description:
      "Collect team entries and player profiles via a single link, verify eligibility, and approve rosters straight into your tournament pool.",
  },
  {
    icon: ICONS.scoreboard,
    title: "Live standings",
    subtitle: "Instant points updates",
    description:
      "Update match scores from courtside or pitchside and watch standings, tiebreakers, and top-performer leaderboards recalculate live.",
  },
  {
    icon: ICONS.download,
    title: "Squads & instant exports",
    subtitle: "Rosters & spend logs",
    description:
      "Publish public squad pages and download complete match sheets, sold/unsold lists, and team spend summaries the moment play ends.",
  },
] as const;

export const EVENT_FILTERS: ReadonlyArray<{ value: SportSlug | "all"; label: string }> = [
  { value: "all", label: "All sports" },
  { value: "cricket", label: SPORT_LABELS.cricket },
  { value: "football", label: SPORT_LABELS.football },
  { value: "badminton", label: SPORT_LABELS.badminton },
];

export const FEATURED_TOURNAMENTS: FeaturedTournament[] = [
  {
    id: "sanjeevni-cup-s12",
    sport: "cricket",
    status: "registration-open",
    name: "Sanjeevni Cup Season 12",
    startDate: "2026-12-20",
    participants: "6 Teams",
    city: "Mumbai",
    description:
      "Community T20 league featuring a live player auction, 18 Lakh VC team purses, and full broadcast overlays.",
    highlight: "18L VC Purse",
    ctaLabel: "View event",
  },
  {
    id: "metro-7v7-corporate-shield",
    sport: "football",
    status: "live",
    name: "Metro 7v7 Corporate Shield",
    startDate: "2026-12-14",
    participants: "12 Teams",
    city: "Bengaluru",
    description:
      "Weekend 7-a-side turf championship with 3 group pools, automated quarterfinals, and live golden-boot standings.",
    highlight: "24 Matches",
    ctaLabel: "View brackets",
  },
  {
    id: "city-shuttle-open-2026",
    sport: "badminton",
    status: "upcoming",
    name: "City Shuttle Open 2026",
    startDate: "2026-12-27",
    participants: "32 Players",
    city: "Pune",
    description:
      "Men's & women's singles and mixed doubles knockout draw with court-by-court live match queue.",
    highlight: "4 Courts",
    ctaLabel: "Register now",
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    icon: ICONS.configure,
    title: "Configure your sport",
    description: "Pick your sport, tournament format, team purses, and squad rules.",
  },
  {
    icon: ICONS.share,
    title: "Invite teams & players",
    description: "Share your registration link or import existing player lists from Excel or CSV.",
  },
  {
    icon: ICONS.auction,
    title: "Run auctions & brackets",
    description: "Host live player bidding or generate fixtures and match schedules in one click.",
  },
  {
    icon: ICONS.broadcast,
    title: "Broadcast & crown winners",
    description: "Show live scores and auction arenas on projectors and streams with instant exports.",
  },
] as const;
