/** `yyyy-mm-dd` in local time, as date inputs use (toISOString would shift the day for timezones ahead of UTC). */
export const toIsoDate = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
