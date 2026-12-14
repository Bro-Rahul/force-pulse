/**
 * Messages for the `?error=` code on /login.
 * Covers our backend ApiError codes (set in the signIn callback) and NextAuth's own codes.
 */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
    // Backend (ApiError.code)
    INVALID_TOKEN: "Google couldn't verify your account. Try signing in again.",
    USER_NOT_FOUND: "We couldn't find your account. Try signing in again.",
    VALIDATION_ERROR: "Sign-in request was incomplete. Try again.",
    DATA_INTEGRITY_ERROR: "An account with these details already exists.",
    NETWORK_ERROR: "Can't reach Force Pulse right now. Check your connection and try again.",
    HTTP_ERROR: "Something went wrong on our side. Try again in a moment.",

    // NextAuth
    AccessDenied: "Access was denied for this account.",
    OAuthSignin: "Couldn't start Google sign-in. Try again.",
    OAuthCallback: "Google sign-in was cancelled or failed. Try again.",
    OAuthAccountNotLinked: "This email is already linked to another sign-in method.",
    Callback: "Sign-in failed. Try again.",
    Configuration: "Sign-in isn't configured correctly. Contact support.",
    SessionRequired: "Sign in to continue.",
};

const DEFAULT_MESSAGE = "Sign-in failed. Try again.";

export const getAuthErrorMessage = (code: string) => AUTH_ERROR_MESSAGES[code] ?? DEFAULT_MESSAGE;
