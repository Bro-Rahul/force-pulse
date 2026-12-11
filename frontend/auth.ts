import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { AUTH_ERROR_CODES } from "@/constants/auth";
import { ROUTES } from "@/constants/routes";
import { loginWithGoogle } from "@/services/auth.service";
import { ApiError } from "@/services/http-client";
import type { AuthResponse } from "@/types/auth";
import { getJwtExpiry } from "@/utils/jwt";

/**
 * NextAuth (Auth.js v5) setup.
 *
 * Flow: Google OAuth → Google ID token → `POST /auth/google` on the backend →
 * backend JWT, kept in NextAuth's encrypted session cookie. Read it on the
 * server with `const session = await auth()` and pass `session.accessToken` to
 * services as the `token` option.
 *
 * Env (see .env.example): AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET.
 */

/** Backend login result, carried from the signIn callback to the jwt callback. */
type AccountWithBackend = { backend?: AuthResponse };

function errorRedirect(code: string) {
  return `${ROUTES.auth}?error=${encodeURIComponent(code)}`;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt" },
  pages: {
    signIn: ROUTES.auth,
    error: ROUTES.auth,
  },
  callbacks: {
    async signIn({ account }) {
      if (account?.provider !== "google" || !account.id_token) {
        return errorRedirect(AUTH_ERROR_CODES.invalidGoogleToken);
      }
      try {
        // The same `account` object is handed to the jwt callback next.
        (account as AccountWithBackend).backend = await loginWithGoogle(account.id_token);
        return true;
      } catch (error) {
        if (error instanceof ApiError) {
          if (error.status === 409) return errorRedirect(AUTH_ERROR_CODES.accountConflict);
          if (error.status === 400 || error.status === 401) {
            return errorRedirect(AUTH_ERROR_CODES.invalidGoogleToken);
          }
        }
        console.error("[auth] backend Google login failed", error);
        return errorRedirect(AUTH_ERROR_CODES.backendUnavailable);
      }
    },

    async jwt({ token, account }) {
      const backend = (account as AccountWithBackend | null | undefined)?.backend;
      if (backend) {
        return {
          ...token,
          name: backend.username ?? token.name,
          email: backend.email ?? token.email,
          picture: backend.avatarUrl ?? token.picture,
          accessToken: backend.token,
          accessTokenExpiresAt: getJwtExpiry(backend.token),
          userId: String(backend.userId),
          role: backend.role,
          newUser: backend.newUser,
        };
      }
      // Sign the user out once the backend JWT has expired.
      if (token.accessTokenExpiresAt && Date.now() >= token.accessTokenExpiresAt) return null;
      return token;
    },

    session({ session, token }) {
      session.accessToken = token.accessToken ?? "";
      session.user.id = token.userId ?? "";
      if (token.role) session.user.role = token.role;
      session.user.newUser = token.newUser ?? false;
      return session;
    },
  },
});
