import { Account, NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { AUTH_ERROR_CODES } from "@/constants/auth";
import { ROUTES } from "@/constants/routes";
import { loginWithGoogle } from "@/services/auth.service";
import { ApiError } from "@/services/http-client";
import type { AuthResponse } from "@/types/auth";
import { getJwtExpiry } from "@/utils/jwt";

/**
 * NextAuth (v4) setup.
 *
 * Flow: Google OAuth → Google ID token → `POST /auth/login` on the backend,
 * which verifies the ID token and returns its own JWT → kept in NextAuth's
 * encrypted session cookie. On the server read it with
 * `const session = await getServerSession(authOptions)` and pass
 * `session.accessToken` to services as the `token` option.
 *
 * Env: NEXTAUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET.
 */

/** Backend login result, carried from the signIn callback to the jwt callback. */
type AccountWithBackend = Account & { backend?: AuthResponse };

function errorRedirect(code: string) {
    return `${ROUTES.AUTH}?error=${encodeURIComponent(code)}`;
}

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
    ],
    secret: process.env.NEXTAUTH_SECRET!,
    session: { strategy: "jwt" },
    pages: {
        signIn: ROUTES.AUTH,
        error: ROUTES.AUTH,
    },
    callbacks: {
        /** Send Google's ID token to the backend to verify it and get our JWT. */
        async signIn({ account }) {
            if (account?.provider !== "google" || !account.id_token) {
                return errorRedirect(AUTH_ERROR_CODES.invalidGoogleToken);
            }
            try {
                // NextAuth hands this same `account` object to the jwt callback next.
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

        /** On sign-in, store the backend JWT and user in the NextAuth token. */
        async jwt({ token, account, trigger, session }) {
            const backend = (account as AccountWithBackend | null | undefined)?.backend;
            if (backend) {
                return {
                    ...token,
                    name: backend.username ?? token.name,
                    email: backend.email ?? token.email,
                    picture: backend.avatarUrl ?? token.picture,
                    accessToken: backend.token,
                    accessTokenExpiresAt: getJwtExpiry(backend.token),
                    userId: backend.id,
                    role: backend.userRole,
                    profileCreated: backend.profileCreated,
                };
            }
            // The last onboarding step calls `update({ profileCreated: true })`.
            // Only allow switching it on; the backend's login response stays the source of truth.
            if (trigger === "update" && session?.profileCreated === true) {
                return { ...token, profileCreated: true };
            }
            // Once the backend JWT has expired, drop it so the user has to sign in again.
            if (token.accessTokenExpiresAt && Date.now() >= token.accessTokenExpiresAt) {
                return { ...token, accessToken: undefined, accessTokenExpiresAt: undefined };
            }
            return token;
        },

        /** Expose the backend JWT and user fields on the session. */
        async session({ session, token }) {
            session.accessToken = token.accessToken ?? "";
            session.user = {
                ...session.user,
                id: token.userId ?? "",
                role: token.role ?? "PLAYER",
                profileCreated: token.profileCreated ?? false,
            };
            return session;
        },
    },
};
