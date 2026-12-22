import { Cast, Download, Feather, Gavel, Goal, ListOrdered, LucideIcon, Network, Share2, SlidersHorizontal, Swords, Trophy, UserCheck, Volleyball } from "lucide-react";
import { ROUTES } from "./routes";

/** Header links. Those with a hash jump to a section of the home page (ids set in components/home). */
export const MAIN_NAV = [
  { label: "Home", href: ROUTES.home },
  { label: "Tournaments", href: ROUTES.tournaments },
  { label: "Teams", href: ROUTES.teams.root },
  { label: "Auctions", href: ROUTES.auctions.root },
  { label: "How it works", href: `${ROUTES.home}#how-it-works` },
  { label: "Sports", href: `${ROUTES.home}#sports` },
] as const;

export const HERO_STATS = [
  { value: "12+ Sports", label: "Custom formats & rules" },
  { value: "0.1s Sync", label: "Live bids & match scores" },
  { value: "Big-Screen", label: "Projector & stream ready" },
] as const;


export const SPORTS: { name: string; description: string; icon: LucideIcon }[] = [
  {
    name: "Cricket",
    description: "T10, T20, box cricket, and franchise leagues with live player auctions and NRR tables.",
    icon: Trophy,
  },
  {
    name: "Football",
    description: "5v5 turf cups, 7v7 leagues, and 11-a-side knockouts with goal difference tracking.",
    icon: Goal,
  },
  {
    name: "Badminton",
    description: "Singles, doubles, and mixed-team club championships with court scheduling.",
    icon: Feather,
  },
  {
    name: "Kabaddi",
    description: "Pro-style mat tournaments with category-based player auctions and raid-point logs.",
    icon: Swords,
  },
  {
    name: "Volleyball",
    description: "Best-of-three and five-set group stages with automated semi-final seeding.",
    icon: Volleyball,
  },
];

export const AUCTION_FEATURES = ["One-click undo", "Excel / CSV import", "Stream overlay"] as const;


export const SERVICES: { title: string; subtitle: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Brackets & fixtures",
    subtitle: "Knockout & league tables",
    description:
      "Generate balanced group stages, round-robin schedules, and knockout trees with automatic venue and time-slot assignments.",
    icon: Network,
  },
  {
    title: "Player registration",
    subtitle: "Shareable signup links",
    description:
      "Collect team entries and player profiles via a single link, verify eligibility, and approve rosters straight into your tournament pool.",
    icon: UserCheck,
  },
  {
    title: "Live standings",
    subtitle: "Instant points updates",
    description:
      "Update match scores from courtside or pitchside and watch standings, tiebreakers, and top-performer leaderboards recalculate live.",
    icon: ListOrdered,
  },
  {
    title: "Squads & instant exports",
    subtitle: "Rosters & spend logs",
    description:
      "Publish public squad pages and download complete match sheets, sold/unsold lists, and team spend summaries the moment play ends.",
    icon: Download,
  },
];


export const STEPS: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Configure your sport",
    description: "Pick your sport, tournament format, team purses, and squad rules.",
    icon: SlidersHorizontal,
  },
  {
    title: "Invite teams & players",
    description: "Share your registration link or import existing player lists from Excel or CSV.",
    icon: Share2,
  },
  {
    title: "Run auctions & brackets",
    description: "Host live player bidding or generate fixtures and match schedules in one click.",
    icon: Gavel,
  },
  {
    title: "Broadcast & crown winners",
    description: "Show live scores and auction arenas on projectors and streams with instant exports.",
    icon: Cast,
  },
];


export const FOOTER_COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: ROUTES.hash },
      { label: "Browse tournaments", href: ROUTES.tournaments },
      { label: "Player auctions", href: ROUTES.auctions.root },
      { label: "Supported sports", href: ROUTES.hash },
    ],
  },
  {
    title: "Organisers",
    links: [
      { label: "How it works", href: ROUTES.hash },
      { label: "Organise a tournament", href: ROUTES.organise },
      { label: "Sign in", href: ROUTES.login },
    ],
  },
] as const;