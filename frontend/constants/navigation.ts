import { ROUTES } from "./routes";
import { SPORT_LABELS, SPORTS } from "./sports";

export type NavLink = { href: string; label: string };

export const HEADER_NAV_LINKS: NavLink[] = [
  { href: ROUTES.HOME, label: "Home" },
  { href: "#", label: "Tournaments" },
  { href: "#", label: "Auctions" },
  { href: "#", label: "How it works" },
  { href: "#", label: "Sports" },
];

/** Link columns in the site footer. `span` is the column width on the 12-column md+ grid. */
export const FOOTER_COLUMNS: { title: string; span: string; links: NavLink[] }[] = [
  {
    title: "Explore",
    span: "md:col-span-3",
    links: [
      { href: ROUTES.HOME, label: "Home" },
      { href: "#", label: "Browse tournaments" },
      { href: "#", label: "Player auctions" },
      { href: "#", label: "Supported sports" },
    ],
  },
  {
    title: "Organisers",
    span: "md:col-span-4",
    links: [
      { href: "#", label: "How it works" },
      // No organise page yet. Point this at its route once it exists.
      { href: ROUTES.HOME, label: "Organise a tournament" },
      { href: ROUTES.AUTH, label: "Sign in" },
    ],
  },
];

/** "Cricket · Football · …" line in the footer. */
export const FOOTER_SPORTS_LINE = SPORTS.map((sport) => SPORT_LABELS[sport]).join(" · ");
