import { ROUTES } from "@/common/constants/routes";
import { ApiError } from "@/common/repository/apiErrors";
import { googleLogin } from "@/common/repository/auth.repo";
import { LoginResponseType } from "@/common/types/LoginResponseType";
import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const loginErrorUrl = (code: string) => `${ROUTES.login}?error=${encodeURIComponent(code)}`;

export const options: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!
        })
    ],
    // Every NextAuth error (cancelled consent, misconfig…) lands on /login?error=<code>.
    pages: {
        signIn: ROUTES.login,
        error: ROUTES.login,
    },
    callbacks: {
        /**
         * Exchange the Google ID token for our backend user here, not in `jwt`:
         * only `signIn` can redirect with our own error code. An error thrown in
         * `jwt` is swallowed by NextAuth and becomes a generic `?error=Callback`.
         */
        async signIn({ account }) {
            if (account?.provider !== "google") return true;
            if (!account.id_token) return loginErrorUrl("INVALID_TOKEN");

            try {
                // `account` is the same object NextAuth passes to `jwt` next.
                account.backendUser = await googleLogin(account.id_token);
                return true;
            } catch (err) {
                return loginErrorUrl(err instanceof ApiError ? err.code : "HTTP_ERROR");
            }
        },

        async jwt({ account, token, trigger }) {
            if (account?.backendUser) {
                token.user = account.backendUser as LoginResponseType;
            }
            if (trigger === "update") {
                token.user.profileCreated = true;
            }
            return token;
        },

        async session({ token, session }) {
            // The backend sends the id as text at sign-in, but as a number everywhere else.
            session.user = { ...token.user, id: Number(token.user.id) };
            return session;
        }
    }
}
