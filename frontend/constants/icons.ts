/**
 * Material Symbols names used in the app, keyed by meaning.
 * `<Icon name={ICONS.arrowForward} />`. Browse names at https://fonts.google.com/icons
 */

export const ICONS = {
  // General UI
  arrowForward: "arrow_forward",
  bolt: "bolt",
  trophy: "emoji_events",
  stadium: "stadium",
  addCircle: "add_circle",
  menu: "menu",
  close: "close",
  login: "login",
  shieldLock: "shield_lock",
  error: "error",
  arrowBack: "arrow_back",
  verified: "verified",
  checkCircle: "check_circle",
  check: "check",
  expandMore: "expand_more",
  expandLess: "expand_less",

  // Sports
  cricket: "sports_cricket",
  football: "sports_soccer",
  badminton: "sports_tennis",
  kabaddi: "sports_kabaddi",
  volleyball: "sports_volleyball",

  // Platform services
  brackets: "account_tree",
  logout: "logout",
  registration: "how_to_reg",
  scoreboard: "scoreboard",
  download: "download",

  // How it works
  configure: "tune",
  share: "share",
  auction: "gavel",
  broadcast: "cast",
} as const;

export type IconName = (typeof ICONS)[keyof typeof ICONS];
