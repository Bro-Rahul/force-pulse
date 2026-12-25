import { ROUTES } from "./routes";

/** Header links. Those with a hash jump to a section of the home page (ids set in features/home/components). */
export const MAIN_NAV = [
  { label: "Home", href: ROUTES.home },
  { label: "Tournaments", href: ROUTES.tournaments },
  { label: "Teams", href: ROUTES.teams.root },
  { label: "Tournament teams", href: ROUTES.tournamentTeams },
  { label: "Auctions", href: ROUTES.auctions.root },
  { label: "Sports", href: `${ROUTES.home}#sports` },
] as const;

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
      { label: "How it works", href: `${ROUTES.home}#how-it-works` },
      { label: "Organise a tournament", href: ROUTES.organise },
      { label: "Sign in", href: ROUTES.login },
    ],
  },
] as const;
