const rupeeFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** 1250000 → "12,50,000". */
export const groupDigits = (amount: number) => rupeeFormat.format(amount);

/** 1250000 → "₹12,50,000". */
export const rupees = (amount: number) => `₹${groupDigits(amount)}`;

/** Reads "₹12,50,000" or "1250000"; null when it isn't a whole amount above zero. */
export function parseRupees(text: string): number | null {
  const digits = text.replace(/[₹,\s]/g, "");
  return /^\d{1,13}$/.test(digits) && Number(digits) > 0 ? Number(digits) : null;
}
