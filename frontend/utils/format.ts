const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/** "2026-12-20" -> "Dec 20, 2026". UTC so server and client render the same text. */
export function formatShortDate(isoDate: string): string {
  return shortDate.format(new Date(isoDate));
}
