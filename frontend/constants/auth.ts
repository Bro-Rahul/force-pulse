/** Copy and error messages for the sign-in page (app/auth). */

export const AUTH_COPY = {
  title: "Sign in to Force Pulse",
  description:
    "Use your Google account to manage tournaments, team rosters, and live player auctions.",
  googleButton: "Continue with Google",
  googleButtonPending: "Redirecting to Google…",
  notice:
    "Instant, password-free sign-in. New organisers and players get an account automatically on first sign-in.",
  legal: "By continuing, you agree to Force Pulse's Terms of Service and Privacy Policy.",
} as const;

/** Header sign-in / sign-out labels. */
export const HEADER_AUTH_COPY = {
  signIn: "Sign in",
  signOut: "Sign out",
  viewProfile: "View profile",
} as const;

/**
 * `?error=` codes the sign-in page can show. NextAuth sets its own codes
 * (AccessDenied, Configuration, …); the backend ones are set in app/api/auth/[...nextauth]/options.ts.
 */
export const AUTH_ERROR_CODES = {
  backendUnavailable: "BackendUnavailable",
  invalidGoogleToken: "InvalidGoogleToken",
  accountConflict: "AccountConflict",
} as const;

export const AUTH_ERROR_MESSAGES: Record<string, string> = {
  [AUTH_ERROR_CODES.backendUnavailable]:
    "We couldn't reach Force Pulse right now. Please try again in a moment.",
  [AUTH_ERROR_CODES.invalidGoogleToken]:
    "Google couldn't verify your sign-in. Please try again.",
  [AUTH_ERROR_CODES.accountConflict]:
    "This email is already linked to a different account. Contact support if this is unexpected.",
  AccessDenied: "Sign-in was cancelled or isn't allowed for this account.",
  OAuthAccountNotLinked: "This email is already linked to a different sign-in method.",
  Configuration: "Sign-in isn't configured correctly. Please contact support.",
};

export const AUTH_ERROR_FALLBACK = "Something went wrong while signing in. Please try again.";
