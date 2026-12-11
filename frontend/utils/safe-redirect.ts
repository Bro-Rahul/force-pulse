/**
 * Keep a post-login redirect on this site. Accepts only app-relative paths
 * ("/tournaments"), never "//evil.com" or "https://…". Falls back otherwise.
 */
export function safeRedirectPath(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
